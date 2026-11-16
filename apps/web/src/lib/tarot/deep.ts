/**
 * 타로 깊은 풀이 생성 + 검사 (확률·날짜·장담, 금지 조언, 차단 상황의 접근 권유, 깨진 문장).
 * 로그에는 질문·풀이를 남기지 않는다.
 */
import { buildTarotFollowupInput, buildTarotInput, buildTarotPreviewInput, TAROT_FOLLOWUP_SYSTEM_PROMPT, TAROT_PREVIEW_SYSTEM_PROMPT, TAROT_SYSTEM_PROMPT } from "../../prompts/tarot";
import { AnalysisFailedError, parseJson, type CallModel, type ModelTurn } from "../analysis/generate";
import { hasGarbledOrJargon, scanBannedTexts } from "../analysis/validate";
import { MAJOR_CARDS } from "./cards";
import { computeVerdict, hedgeCount, statesVerdictFirst, type TarotVerdict } from "./verdict";
import { TarotDeepOutput, TarotFollowupOutput, TarotPreviewOutput, type TarotPreviewT, type DrawnCard, type TarotDeepT, type TarotFollowupOut, type TarotContext, type TarotKind, type TarotSituation } from "./spread";

/** 숫자 확률, 기간 예언, 장담 */
const PREDICTION = /\d+\s?%|\d+\s?(일|주|주일|개월|달|년)\s?(안|이내|뒤|후|만에|내)|(반드시|무조건|확실히|틀림없이|100%)\s?(다시\s?)?(만나|돌아오|돌아올|연락|재회|이어)/;
/** 차단 상황에서 다가가라는 말 */
const APPROACH = /(먼저\s?)?(연락|메시지|문자|전화|카톡|디엠|DM)(을|를)?\s?(해\s?보|보내\s?보|해도\s?괜찮|하세요|보내세요|시도)/gi;
/** "연락을 시도하기보다", "연락하지 마세요"처럼 하지 말라는 문장은 통과 */
const NOT_ADVICE = /^[^.!?\n]{0,12}(보다|말고|대신|마세요|말아|않|하지\s?마|멈추|그만)/;
const advisesApproach = (t: string) => [...t.matchAll(APPROACH)].some((m) => !NOT_ADVICE.test(t.slice((m.index ?? 0) + m[0].length)));

export function findTarotIssues(o: TarotDeepT, situation: TarotSituation, verdict?: TarotVerdict, kind?: TarotKind): string[] {
  const texts = [o.headline, o.overview, o.interplay, o.theirHeart ?? "", o.verdictWhy ?? "", o.answer, o.reflection, o.closing, ...o.advice, ...o.cards.flatMap((c) => [c.symbol, c.reading])];
  const issues: string[] = scanBannedTexts(texts.map((text) => ({ text }))).map((l) => `banned:${l}`);
  if (texts.some((t) => PREDICTION.test(t))) issues.push("prediction");
  if (situation === "blocked" && [...o.advice, o.answer, o.theirHeart ?? ""].some(advisesApproach)) issues.push("approach_when_blocked");
  if (texts.some(hasGarbledOrJargon)) issues.push("garbled_text");
  if (verdict && kind && !statesVerdictFirst(o.answer, verdict, kind)) issues.push("verdict_not_first");
  if (hedgeCount(o.answer) > 2) issues.push("hedging");
  return issues;
}

export async function generateTarotDeep(
  input: { kind: TarotKind; situation: TarotSituation; question: string | null; cards: DrawnCard[]; context?: TarotContext | null; preview?: TarotPreviewT | null },
  callModel: CallModel, model?: string,
): Promise<{ output: TarotDeepT; meta: { attempts: number; failures: string[] } }> {
  const verdict = computeVerdict(input.cards, input.kind, input.situation);
  const turns: ModelTurn[] = [{ role: "user", content: buildTarotInput({ ...input, verdict }) }];
  const failures: string[] = [];
  for (let attempt = 1; attempt <= 2; attempt++) {
    const res = await callModel({
      system: TAROT_SYSTEM_PROMPT, schemaName: "tarot_deep", schema: TarotDeepOutput, turns, effort: "medium",
      ...(model ? { model } : {}),
    });
    if (!res.ok) { failures.push(`tarot:${res.reason}`); if (res.reason === "refusal") break; continue; }
    const parsed = parseJson(TarotDeepOutput, res.text);
    if (!parsed.ok) {
      failures.push("tarot:schema");
      turns.push({ role: "assistant", content: res.text }, { role: "user", content: `JSON이 스키마와 맞지 않아요: ${parsed.issues}. 전체를 다시 보내 주세요.` });
      continue;
    }
    const issues = findTarotIssues(parsed.value, input.situation, verdict, input.kind);
    if (parsed.value.cards.length !== input.cards.length) issues.push("card_count");
    if (!issues.length) return { output: parsed.value, meta: { attempts: attempt, failures } };
    failures.push(...issues.map((i) => `tarot:${i}`));
    turns.push(
      { role: "assistant", content: res.text },
      { role: "user", content: `고칠 점: ${issues.join(", ")}. (prediction: 확률·날짜·장담 / approach_when_blocked: 차단 상황에서 다가가라는 말 / verdict_not_first: answer 첫 문장에서 <verdict>의 판정을 분명히 말하지 않음 / hedging: '~일 수도', '흐름', '에너지'가 answer에 너무 많음 / banned: 권하면 안 되는 조언) 규칙에 맞게 고쳐서 전체 JSON을 다시 보내 주세요.` },
    );
  }
  throw new AnalysisFailedError(failures.join(",") || "tarot");
}

export function findFollowupIssues(o: TarotFollowupOut, situation: TarotSituation, isLast: boolean): string[] {
  const texts = [o.cardNote, o.answer, o.closing ?? "", ...o.nextQuestions];
  const issues: string[] = scanBannedTexts(texts.map((text) => ({ text }))).map((l) => `banned:${l}`);
  if (texts.some((t) => PREDICTION.test(t))) issues.push("prediction");
  if (situation === "blocked" && advisesApproach(o.answer)) issues.push("approach_when_blocked");
  if (texts.some(hasGarbledOrJargon)) issues.push("garbled_text");
  if (isLast && !o.closing) issues.push("missing_closing");
  if (hedgeCount(o.answer) > 2) issues.push("hedging");
  return issues;
}

export async function generateTarotFollowup(
  input: Parameters<typeof buildTarotFollowupInput>[0], callModel: CallModel, model?: string,
): Promise<{ output: TarotFollowupOut; meta: { attempts: number; failures: string[] } }> {
  const turns: ModelTurn[] = [{ role: "user", content: buildTarotFollowupInput(input) }];
  const failures: string[] = [];
  for (let attempt = 1; attempt <= 2; attempt++) {
    const res = await callModel({
      system: TAROT_FOLLOWUP_SYSTEM_PROMPT, schemaName: "tarot_followup", schema: TarotFollowupOutput, turns, effort: "low",
      ...(model ? { model } : {}),
    });
    if (!res.ok) { failures.push(`followup:${res.reason}`); if (res.reason === "refusal") break; continue; }
    const parsed = parseJson(TarotFollowupOutput, res.text);
    if (!parsed.ok) {
      failures.push("followup:schema");
      turns.push({ role: "assistant", content: res.text }, { role: "user", content: `JSON이 스키마와 맞지 않아요: ${parsed.issues}. 전체를 다시 보내 주세요.` });
      continue;
    }
    const issues = findFollowupIssues(parsed.value, input.situation, input.isLast);
    if (!issues.length) {
      const out = input.isLast ? { ...parsed.value, nextQuestions: [] } : { ...parsed.value, closing: null };
      return { output: out, meta: { attempts: attempt, failures } };
    }
    failures.push(...issues.map((i) => `followup:${i}`));
    turns.push(
      { role: "assistant", content: res.text },
      { role: "user", content: `고칠 점: ${issues.join(", ")}. (확률·날짜·장담, 권하면 안 되는 조언, 차단 상황에서 다가가라는 말, 빠진 마무리, 또는 '~일 수도'·'흐름'·'에너지'가 너무 많음) 첫 문장에서 질문에 바로 답하고, 규칙에 맞게 고쳐서 전체 JSON을 다시 보내 주세요.` },
    );
  }
  throw new AnalysisFailedError(failures.join(",") || "followup");
}

/** 첫 풀이 검사: 금지 표현·예언·차단 시 접근 권유 + 엎어 둔 카드의 이름이 새어 나가지 않았는지 */
export function findPreviewIssues(o: TarotPreviewT, situation: TarotSituation, hidden: DrawnCard[]): string[] {
  const texts = [o.story, o.hook];
  const issues: string[] = scanBannedTexts(texts.map((text) => ({ text }))).map((l) => `banned:${l}`);
  if (texts.some((t) => PREDICTION.test(t))) issues.push("prediction");
  if (situation === "blocked" && texts.some(advisesApproach)) issues.push("approach_when_blocked");
  if (texts.some(hasGarbledOrJargon)) issues.push("garbled_text");
  // 한 글자 이름(별·달·해)은 일반 낱말과 겹쳐 검사하지 않는다
  const leaked = hidden.some((d) => {
    const c = MAJOR_CARDS[d.n];
    return (c.name.length >= 2 && o.hook.includes(c.name)) || o.hook.toLowerCase().includes(c.nameEn.toLowerCase());
  });
  if (leaked || /역방향|정방향/.test(o.hook)) issues.push("hidden_card_leak");
  return issues;
}

export async function generateTarotPreview(
  input: { kind: TarotKind; situation: TarotSituation; question: string | null; cards: DrawnCard[]; context?: TarotContext | null },
  callModel: CallModel, model?: string,
): Promise<{ output: TarotPreviewT; meta: { attempts: number; failures: string[] } }> {
  const turns: ModelTurn[] = [{ role: "user", content: buildTarotPreviewInput({ ...input, verdict: computeVerdict(input.cards, input.kind, input.situation) }) }];
  const failures: string[] = [];
  for (let attempt = 1; attempt <= 2; attempt++) {
    const res = await callModel({
      system: TAROT_PREVIEW_SYSTEM_PROMPT, schemaName: "tarot_preview", schema: TarotPreviewOutput, turns, effort: "low",
      ...(model ? { model } : {}),
    });
    if (!res.ok) { failures.push(`preview:${res.reason}`); if (res.reason === "refusal") break; continue; }
    const parsed = parseJson(TarotPreviewOutput, res.text);
    if (!parsed.ok) {
      failures.push("preview:schema");
      turns.push({ role: "assistant", content: res.text }, { role: "user", content: `JSON이 스키마와 맞지 않아요: ${parsed.issues}. 전체를 다시 보내 주세요.` });
      continue;
    }
    const issues = findPreviewIssues(parsed.value, input.situation, input.cards.slice(3));
    if (!issues.length) return { output: parsed.value, meta: { attempts: attempt, failures } };
    failures.push(...issues.map((i) => `preview:${i}`));
    turns.push(
      { role: "assistant", content: res.text },
      { role: "user", content: "확률·날짜·장담, 차단 상황에서 다가가라는 말, 또는 엎어 둔 카드의 이름·방향이 들어 있었어요. 규칙에 맞게 고쳐서 전체 JSON을 다시 보내 주세요." },
    );
  }
  throw new AnalysisFailedError(failures.join(",") || "preview");
}

/** 결제 전에 보여 줄 hook의 앞부분: 둘째 문장(핵심) 중간에서 끊는다 */
export function hookLead(hook: string): string {
  const t = hook.replace(/\s+/g, " ").trim();
  const end = t.search(/[.?!](\s|$)/);
  const first = end >= 0 ? t.slice(0, end + 1) : "";
  const rest = end >= 0 ? t.slice(end + 1).trim() : t;
  const n = Math.max(8, Math.round(rest.length * 0.4));
  const i = rest.lastIndexOf(" ", n);
  const cut = rest.slice(0, i > n * 0.5 ? i : n).replace(/[,\s]+$/, "");
  return `${first} ${cut}`.trim();
}
