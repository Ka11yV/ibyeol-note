/**
 * 분석 파이프라인 — 분석가의 작업 순서를 따른다.
 *   1) 코딩: 메시지마다 이론 기반 행동 코드 (AI, 관찰만)
 *   2) 지표: 코드를 집계해 고트만 비율·연결 시도 반응 등 계산 (코드, AI 아님)
 *   3) 사례 개념화: 코딩 전사본 + 지표 + 통계로 보고서 작성 (AI)
 *   4) 후처리: 근거 번호 → 실제 문장, 2차원 애착 판정, 금지 조언 검사
 *
 * 모델 호출은 CallModel로 주입받는다 → 테스트에서는 가짜, 실제로는 openai-client.ts.
 * 로그 원칙: 메시지 본문·인용·모델 출력은 절대 로그에 남기지 않는다. 남기는 건 시도 횟수와 실패 종류뿐.
 */
import { detectSelfHarm } from "@reconnect/analyzer";
import type { z } from "zod";
import { ANALYSIS_SYSTEM_PROMPT, buildAnalysisInput } from "../../prompts/analysis";
import { buildCodingInput, CODING_SYSTEM_PROMPT } from "../../prompts/coding";
import { buildSummaryInput, SUMMARY_SYSTEM_PROMPT } from "../../prompts/summary";
import { buildRepairInput, REPAIR_SYSTEM_PROMPT, type RepairItem } from "../../prompts/repair";
import type { Code } from "./codes";
import { fitSegments } from "./fit";
import { computeMetrics, type RelationshipMetrics } from "./metrics";
import {
  AnalysisOutputLLM, CodingOutput, RepairOutput, SummaryOutputLLM,
  type AnalysisOutputLLMT, type AnalysisOutputT, type AnalyzeRequest, type PreviewT, type StoredSummaryT, type SummaryOutputLLMT,
} from "./schema";
import { buildTranscript, renderTranscript, type TranscriptMessage } from "./transcript";
import { findHookCandidates, renderHookCandidates } from "./hook-candidates";
import {
  enforceConsistency, findBannedAdviceDetailed, findGarbledFields, findJargonFields, findSummaryIssues, materializeReport, pathKey,
  replaceField, textFields, typeFromDimensions, type FieldPath,
} from "./validate";

export interface ModelTurn { role: "user" | "assistant"; content: string }
export type Effort = "low" | "medium" | "high";

export interface ModelRequest {
  system: string;
  schemaName: "relationship_coding" | "relationship_analysis" | "relationship_repair" | "relationship_summary" | "reply_help" | "tarot_deep" | "tarot_followup" | "tarot_preview" | "sound_story";
  schema: z.ZodType;
  turns: ModelTurn[];
  effort: Effort;
  /** 지정하면 기본 모델 대신 이 모델로 (무료 요약은 작은 모델) */
  model?: string;
}

export type ModelResult =
  | { ok: true; text: string }
  | { ok: false; reason: "refusal" | "incomplete" | "error"; detail?: string };

export type CallModel = (req: ModelRequest) => Promise<ModelResult>;

export interface GenerateResult {
  output: AnalysisOutputT;
  safetyFlag: boolean;
  meta: {
    codingAttempts: number; analysisAttempts: number; repairCalls: number;
    droppedRefs: number; unknownCodeIds: number; failures: string[];
  };
}

export class AnalysisFailedError extends Error {
  constructor(public readonly reason: string) {
    super(`analysis failed: ${reason}`);
    this.name = "AnalysisFailedError";
  }
}

/** 코딩: 스키마 실패 시 1회 재시도. 개념화: 스키마 1회 + 금지 조언 1회 재생성 */
export const MAX_CODING_ATTEMPTS = 2;
export const MAX_ANALYSIS_ATTEMPTS = 3;
/** 검사에 걸린 문장만 고치는 부분 수정 횟수 (리포트 한 벌당). 그래도 남으면 전체 재작성 */
export const MAX_REPAIR_ROUNDS = 2;

type Issue = { path: FieldPath; problem: RepairItem["problem"]; label: string };

/** 깨진 문장 + 금지 조언 검사. 같은 필드가 여러 번 걸리면 하나로 */
export function findIssues(out: AnalysisOutputLLMT): { issues: Issue[]; bannedHits: ReturnType<typeof findBannedAdviceDetailed> } {
  const issues = new Map<string, Issue>();
  for (const g of findGarbledFields(out)) issues.set(pathKey(g.path), { path: g.path, problem: "broken", label: "garbled_text" });
  for (const j of findJargonFields(out)) {
    if (!issues.has(pathKey(j.path))) issues.set(pathKey(j.path), { path: j.path, problem: "jargon", label: "jargon" });
  }
  const bannedHits = findBannedAdviceDetailed(out);
  for (const h of bannedHits) {
    const k = pathKey(h.path);
    if (!issues.has(k)) issues.set(k, { path: h.path, problem: h.label === "재회 보장" ? "guarantee" : "advice", label: `banned_advice:${h.label}` });
  }
  return { issues: [...issues.values()], bannedHits };
}

/**
 * 걸린 필드만 모델에게 고치게 한다. 고친 결과를 다시 검사해서 깨끗해질 때까지 최대 MAX_REPAIR_ROUNDS 번.
 * 깨끗해지면 고친 리포트, 아니면 null (호출한 쪽이 전체 재작성으로 넘어감)
 */
async function repairFields(
  out: AnalysisOutputLLMT, callModel: CallModel, failures: string[], counter: { calls: number },
): Promise<AnalysisOutputLLMT | null> {
  let current = out;
  for (let round = 1; round <= MAX_REPAIR_ROUNDS; round++) {
    const { issues, bannedHits } = findIssues(current);
    if (!issues.length) return current;
    // 개발 중 오탐 확인용. 운영에서는 절대 켜지 않는다 (AI 출력 문장이 로그에 남음)
    if (process.env.ANALYSIS_DEBUG === "1" && process.env.NODE_ENV !== "production") {
      for (const h of bannedHits) console.warn(`[analysis:debug] 금지 조언 검사 ${h.label}: …${h.snippet}…`);
    }
    failures.push(...[...new Set(issues.map((i) => `analysis:${i.label}`))]);

    const byKey = new Map(textFields(current).map((f) => [pathKey(f.path), f.text]));
    const items: RepairItem[] = issues.slice(0, 12).map((it, n) => ({
      id: `f${n + 1}`, problem: it.problem, text: byKey.get(pathKey(it.path)) ?? "",
    }));
    counter.calls++;
    const res = await callModel({
      system: REPAIR_SYSTEM_PROMPT, schemaName: "relationship_repair", schema: RepairOutput,
      turns: [{ role: "user", content: buildRepairInput(items) }], effort: "low",
    });
    if (!res.ok) { failures.push(`repair:${res.reason}`); return null; }
    const parsed = parseJson(RepairOutput, res.text);
    if (!parsed.ok) { failures.push("repair:schema"); return null; }
    const fixes = new Map(parsed.value.fixes.map((f) => [f.id.trim(), f.text]));
    items.forEach((it, n) => {
      const text = fixes.get(it.id)?.trim();
      if (text) current = replaceField(current, issues[n].path, text);
    });
  }
  return findIssues(current).issues.length ? null : current;
}

export function parseJson<T>(schema: z.ZodType<T>, text: string): { ok: true; value: T } | { ok: false; issues: string } {
  let json: unknown;
  try {
    json = JSON.parse(text);
  } catch {
    return { ok: false, issues: "JSON 형식이 아닙니다." };
  }
  const r = schema.safeParse(json);
  if (r.success) return { ok: true, value: r.data };
  // 경로와 메시지만 (값은 넣지 않음)
  return { ok: false, issues: r.error.issues.slice(0, 8).map((i) => `- ${i.path.join(".")}: ${i.message}`).join("\n") };
}

const retryMsg = (issues: string) =>
  `응답이 스키마 검증에 실패했어요. 아래 문제를 고쳐 전체 JSON을 다시 보내 주세요.\n${issues}`;

async function codeTranscript(
  transcript: TranscriptMessage[], callModel: CallModel, failures: string[],
): Promise<{ codes: Map<string, Code[]>; attempts: number; unknownIds: number }> {
  const turns: ModelTurn[] = [{ role: "user", content: buildCodingInput(renderTranscript(transcript)) }];
  const ids = new Set(transcript.map((m) => m.id));
  for (let attempt = 1; attempt <= MAX_CODING_ATTEMPTS; attempt++) {
    const res = await callModel({ system: CODING_SYSTEM_PROMPT, schemaName: "relationship_coding", schema: CodingOutput, turns, effort: "low" });
    if (!res.ok) {
      failures.push(`coding:${res.reason}${res.detail ? `:${res.detail}` : ""}`);
      if (res.reason === "refusal") break;
      continue;
    }
    const parsed = parseJson(CodingOutput, res.text);
    if (!parsed.ok) {
      failures.push("coding:schema");
      turns.push({ role: "assistant", content: res.text }, { role: "user", content: retryMsg(parsed.issues) });
      continue;
    }
    const codes = new Map<string, Code[]>();
    let unknownIds = 0;
    for (const c of parsed.value.codes) {
      const id = c.id.trim();
      if (!ids.has(id)) { unknownIds++; continue; }
      codes.set(id, [...new Set([...(codes.get(id) ?? []), ...c.codes])]);
    }
    return { codes, attempts: attempt, unknownIds };
  }
  throw new AnalysisFailedError(failures.join(",") || "coding");
}

async function formulate(
  req: AnalyzeRequest, transcript: TranscriptMessage[], codes: Map<string, Code[]>,
  metrics: RelationshipMetrics, callModel: CallModel, failures: string[], firstReading?: PreviewT | null,
): Promise<{ output: AnalysisOutputT; attempts: number; droppedRefs: number; repairCalls: number }> {
  const repairCounter = { calls: 0 };
  const turns: ModelTurn[] = [{
    role: "user",
    content: buildAnalysisInput({ req, metrics, codedTranscript: renderTranscript(transcript, codes), firstReading }),
  }];
  for (let attempt = 1; attempt <= MAX_ANALYSIS_ATTEMPTS; attempt++) {
    const res = await callModel({ system: ANALYSIS_SYSTEM_PROMPT, schemaName: "relationship_analysis", schema: AnalysisOutputLLM, turns, effort: "medium" });
    if (!res.ok) {
      failures.push(`analysis:${res.reason}${res.detail ? `:${res.detail}` : ""}`);
      if (res.reason === "refusal") break;
      continue;
    }
    const parsed = parseJson(AnalysisOutputLLM, res.text);
    if (!parsed.ok) {
      failures.push("analysis:schema");
      turns.push({ role: "assistant", content: res.text }, { role: "user", content: retryMsg(parsed.issues) });
      continue;
    }
    let consistent = enforceConsistency(parsed.value);
    if (findIssues(consistent).issues.length) {
      // 걸린 문장만 고친다. 그래도 안 되면 전체를 다시 쓰게 한다
      const repaired = await repairFields(consistent, callModel, failures, repairCounter);
      if (!repaired) {
        turns.push(
          { role: "assistant", content: res.text },
          { role: "user", content: "일부 문장이 깨졌거나 권하면 안 되는 조언이 있었어요. 각 문장을 한 번에 깔끔하게 완성하고, 상대의 자율성을 존중하는 방식으로 고쳐서 전체 JSON을 다시 보내 주세요." },
        );
        continue;
      }
      consistent = enforceConsistency(repaired);
    }
    const { output, droppedRefs } = materializeReport(consistent, transcript, metrics);
    output.report.mode = req.userContext?.goal === "reunite" ? "reunite" : "default";
    if (!firstReading?.turn) output.report.continuation = null;
    return { output, attempts: attempt, droppedRefs, repairCalls: repairCounter.calls };
  }
  throw new AnalysisFailedError(failures.join(",") || "analysis");
}

/** firstReading: 결제 전에 보여 준 앞 장들. 리포트가 그 이야기와 어긋나지 않고, 끊긴 2장을 이어 쓰게 한다 */
export async function generateAnalysis(req: AnalyzeRequest, callModel: CallModel, firstReading?: PreviewT | null): Promise<GenerateResult> {
  const segments = fitSegments(req.segments);
  const transcript = buildTranscript(segments);
  const safetyFlag = req.clientSafetyFlag || detectSelfHarm(transcript.map((m) => m.text));
  const failures: string[] = [];

  const coding = await codeTranscript(transcript, callModel, failures);
  const metrics = computeMetrics(transcript, coding.codes);
  const analysis = await formulate({ ...req, segments }, transcript, coding.codes, metrics, callModel, failures, firstReading);

  return {
    output: analysis.output,
    safetyFlag,
    meta: {
      codingAttempts: coding.attempts, analysisAttempts: analysis.attempts, repairCalls: analysis.repairCalls,
      droppedRefs: analysis.droppedRefs, unknownCodeIds: coding.unknownIds, failures,
    },
  };
}

// ───────── 무료 요약 (결제 전) ─────────

/** 무료 요약에 넣는 대화 분량 (상세 분석의 절반 이하) */
export const SUMMARY_INPUT_CHARS = 12_000;
export const MAX_SUMMARY_ATTEMPTS = 2;
export const SUMMARY_MODEL_DEFAULT = "gpt-5.4-mini";

export interface SummaryResult {
  summary: StoredSummaryT;
  safetyFlag: boolean;
  meta: { attempts: number; failures: string[] };
}

/** 메시지 번호 → 실제 문장. 없는 번호면 null (예고편에서 말풍선만 빠진다) */
function resolveQuote(id: string, transcript: TranscriptMessage[]): { text: string; sender: "나" | "상대" } | null {
  const m = transcript.find((x) => x.id === id.trim());
  return m ? { text: m.text.length > 120 ? m.text.slice(0, 120) + "…" : m.text, sender: m.sender } : null;
}

/** "2026-10-17T21:03" → "10월 17일" */
export function dateLabel(ts: string): string | null {
  const m = /^\d{4}-(\d{2})-(\d{2})/.exec(ts);
  return m ? `${Number(m[1])}월 ${Number(m[2])}일` : null;
}

/** 질문마다 근거 메시지의 날짜 (실제로 있는 번호만, 같은 날은 한 번, 시간순) */
function resolveDates(ids: string[], transcript: TranscriptMessage[]): string[] {
  const ts = ids.map((id) => transcript.find((x) => x.id === id.trim())?.ts).filter((t): t is string => !!t).sort();
  return [...new Set(ts.map(dateLabel).filter((d): d is string => !!d))];
}

/** 2장 끝(turn)에서 상대 마음을 좋은 쪽으로 단정·암시하는 표현 — 끊긴 문장이 거짓 기대를 만들지 않게 */
const FALSE_HOPE = /(아직|여전히)\s?(마음|좋아|사랑|미련)|기다리고\s?있|여지가\s?(있|남)|기회가\s?(있|남)|돌아올/;
/** 반대쪽 과장: 상대 마음을 나쁜 쪽으로 단정하거나 앞날을 예언 */
const DOOM = /마음이\s?(이미\s?)?(떠났|식었|없어요|없었)|이미\s?끝났|이대로면|다시는\s?(안|못)|절대\s?(안|못)/;

type PreviewOut = SummaryOutputLLMT["preview"];
function buildPreview(p: PreviewOut, transcript: TranscriptMessage[]): PreviewT {
  // 같은 말풍선이 1장 단계와 2장에 거듭 나오지 않게: 처음 쓴 곳에만 붙인다
  const main = resolveQuote(p.quoteId, transcript);
  const used = new Set<string>(main ? [main.text] : []);
  const once = (id: string) => {
    const q = resolveQuote(id, transcript);
    if (!q || used.has(q.text)) return null;
    used.add(q.text);
    return q;
  };
  return {
    cycleName: p.cycleName.trim(),
    cycle: {
      intro: p.cycle.intro.trim(),
      steps: p.cycle.steps.map((st) => ({ who: st.who, text: st.text.trim(), quote: once(st.quoteId) })),
      meaning: p.cycle.meaning.trim(),
    },
    quote: main,
    ...(p.reading?.trim() ? { reading: p.reading.trim() } : {}),
    ...(p.turn?.trim() ? { turn: p.turn.trim() } : {}),
    hooks: p.hooks,
    hookDates: p.hooks.map((_, i) => resolveDates(p.hookRefs[i] ?? [], transcript)),
  };
}

/**
 * 결제 전 무료 요약: 작은 모델로 한 번 호출. 통계·행동 지표에 무게를 두고 대화는 일부만 넣는다.
 * primary는 두 축에서 다시 판정하고, 깨진 문장·작업 용어·재회 약속이 있으면 한 번 다시 쓰게 한다.
 */
export async function generateSummary(req: AnalyzeRequest, callModel: CallModel, model?: string): Promise<SummaryResult> {
  const segments = fitSegments(req.segments, SUMMARY_INPUT_CHARS);
  const transcript = buildTranscript(segments);
  const safetyFlag = req.clientSafetyFlag || detectSelfHarm(buildTranscript(req.segments).map((m) => m.text));
  const failures: string[] = [];
  // 2장 후보: 사용자가 곱씹었을 상대의 말 (침묵 직전, 긴 말에 짧은 답, 미룬 말, 마지막 말)
  const hooks = renderHookCandidates(findHookCandidates(transcript));
  const turns: ModelTurn[] = [{ role: "user", content: buildSummaryInput(req, renderTranscript(transcript), hooks, safetyFlag) }];

  for (let attempt = 1; attempt <= MAX_SUMMARY_ATTEMPTS; attempt++) {
    const res = await callModel({
      system: SUMMARY_SYSTEM_PROMPT, schemaName: "relationship_summary", schema: SummaryOutputLLM, turns, effort: "low",
      ...(model ? { model } : {}),
    });
    if (!res.ok) {
      failures.push(`summary:${res.reason}${res.detail ? `:${res.detail}` : ""}`);
      if (res.reason === "refusal") break;
      continue;
    }
    const parsed = parseJson(SummaryOutputLLM, res.text);
    if (!parsed.ok) {
      failures.push("summary:schema");
      turns.push({ role: "assistant", content: res.text }, { role: "user", content: retryMsg(parsed.issues) });
      continue;
    }
    const { dimensions, preview, ...rest } = parsed.value;
    const previewTexts = [...preview.hooks, preview.reading, preview.turn, preview.cycle.intro, preview.cycle.meaning, ...preview.cycle.steps.map((x) => x.text)];
    const issues = findSummaryIssues({ ...rest, preview: { cycleName: preview.cycleName, hooks: previewTexts } });
    if (FALSE_HOPE.test(preview.turn)) issues.push("false_hope");
    if (DOOM.test(preview.turn) || DOOM.test(preview.reading)) issues.push("overstated");
    if (issues.length && attempt < MAX_SUMMARY_ATTEMPTS) {
      failures.push(...issues.map((i) => `summary:${i}`));
      turns.push(
        { role: "assistant", content: res.text },
        { role: "user", content: "일부 문장이 깨졌거나, 분석 작업 용어(코딩·코드·전사본·표본)나 재회를 약속하는 표현, 또는 상대 마음을 좋은 쪽이나 나쁜 쪽으로 단정·암시하는 표현(아직 마음이 있다, 기다리고 있다, 여지가 있다, 마음이 떠났다, 이대로면 끝난다 등)이 있었어요. 긴장감은 그대로 두되 대화에 있는 사실로만 쓰고, turn은 바뀐 사실을 짚는 데서 멈추게 고쳐서 전체 JSON을 다시 보내 주세요." },
      );
      continue;
    }
    // 과장 표현(overstated)은 다시 쓰게만 하고, 마지막 시도에서 남아도 분석을 실패시키지 않는다
    const fatal = issues.filter((i) => i !== "overstated");
    if (issues.includes("overstated")) failures.push("summary:overstated_kept");
    if (fatal.length) throw new AnalysisFailedError(`summary:${fatal.join("+")}`);
    const summary: StoredSummaryT = {
      ...rest,
      me: { ...rest.me, primary: typeFromDimensions(dimensions.me) },
      partner: { ...rest.partner, primary: typeFromDimensions(dimensions.partner) },
      dimensions,
      mode: req.userContext?.goal === "reunite" ? "reunite" : "default",
      ...(req.userContext?.goal ? { goal: req.userContext.goal } : {}),
      preview: buildPreview(preview, transcript),
    };
    return { summary, safetyFlag, meta: { attempts: attempt, failures } };
  }
  throw new AnalysisFailedError(failures.join(",") || "summary");
}
