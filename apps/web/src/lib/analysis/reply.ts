/**
 * 답장 도우미 생성: 상세 리포트 + 받은 메시지 → 읽기·권하는 방식·답장 초안.
 * 로그 원칙은 분석과 같다: 메시지·초안·모델 출력은 남기지 않고, 시도 횟수와 실패 종류만.
 */
import { detectSelfHarm } from "@reconnect/analyzer";
import { buildReplyInput, REPLY_SYSTEM_PROMPT } from "../../prompts/reply";
import { AnalysisFailedError, parseJson, type CallModel, type ModelTurn } from "./generate";
import { ReplyHelpOutput, type ReplyHelpOutputT, type ReplyHelpRequest, type ReportT, type StoredSummaryT } from "./schema";
import { hasGarbledOrJargon, scanBannedTexts } from "./validate";

export const MAX_REPLY_ATTEMPTS = 2;

export interface ReplyResult { output: ReplyHelpOutputT; safetyFlag: boolean; meta: { attempts: number; failures: string[] } }

/** 걸린 문제 종류 (금지 조언, 깨진 문장, 거절·위험 상황에 연락 초안) */
export function findReplyIssues(o: ReplyHelpOutputT): string[] {
  const issues = scanBannedTexts([
    { text: o.reading }, { text: o.stanceReason }, { text: o.timing }, { text: o.afterReply },
    ...(o.draftFeedback ? [{ text: o.draftFeedback }] : []),
    ...o.drafts.flatMap((d) => [{ text: d.text, draft: true }, { text: d.why }]),
  ]).map((l) => `banned:${l}`);
  const texts = [o.reading, o.stanceReason, o.timing, o.afterReply, o.draftFeedback ?? "", ...o.avoid, ...o.drafts.flatMap((d) => [d.text, d.why])];
  if (texts.some(hasGarbledOrJargon)) issues.push("garbled_text");
  if (o.stance === "safety_first" && o.drafts.length) issues.push("drafts_in_safety");
  if (o.stance === "respect_boundary" && o.drafts.length > 1) issues.push("drafts_in_boundary");
  return issues;
}

export async function generateReply(
  report: ReportT, summary: StoredSummaryT | null, req: ReplyHelpRequest, callModel: CallModel, model?: string,
): Promise<ReplyResult> {
  const safetyFlag = req.clientSafetyFlag || detectSelfHarm([req.partnerMessage, req.myDraft ?? ""]);
  const turns: ModelTurn[] = [{ role: "user", content: buildReplyInput(report, summary, req) }];
  const failures: string[] = [];

  for (let attempt = 1; attempt <= MAX_REPLY_ATTEMPTS; attempt++) {
    const res = await callModel({
      system: REPLY_SYSTEM_PROMPT, schemaName: "reply_help", schema: ReplyHelpOutput, turns, effort: "low",
      ...(model ? { model } : {}),
    });
    if (!res.ok) {
      failures.push(`reply:${res.reason}`);
      if (res.reason === "refusal") break;
      continue;
    }
    const parsed = parseJson(ReplyHelpOutput, res.text);
    if (!parsed.ok) {
      failures.push("reply:schema");
      turns.push({ role: "assistant", content: res.text }, { role: "user", content: `JSON이 스키마와 맞지 않아요: ${parsed.issues}. 전체를 다시 보내 주세요.` });
      continue;
    }
    const issues = findReplyIssues(parsed.value);
    if (!issues.length) return { output: parsed.value, safetyFlag, meta: { attempts: attempt, failures } };
    failures.push(...issues.map((i) => `reply:${i}`));
    turns.push(
      { role: "assistant", content: res.text },
      { role: "user", content: "권하면 안 되는 조언(질투 유발, 죄책감 자극, 반복 연락, 차단 우회, SNS 감시, 지인 통한 압박, 재회 보장)이나 깨진 문장, 또는 상황에 맞지 않는 답장 초안이 있었어요. 규칙에 맞게 고쳐서 전체 JSON을 다시 보내 주세요." },
    );
  }
  throw new AnalysisFailedError(failures.join(",") || "reply");
}
