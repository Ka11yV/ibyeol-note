/**
 * 타로 깊은 풀이 생성 + 검사 (확률·날짜·장담, 금지 조언, 차단 상황의 접근 권유, 깨진 문장).
 * 로그에는 질문·풀이를 남기지 않는다.
 */
import { buildTarotFollowupInput, buildTarotInput, TAROT_FOLLOWUP_SYSTEM_PROMPT, TAROT_SYSTEM_PROMPT } from "../../prompts/tarot";
import { AnalysisFailedError, parseJson, type CallModel, type ModelTurn } from "../analysis/generate";
import { hasGarbledOrJargon, scanBannedTexts } from "../analysis/validate";
import { TarotDeepOutput, TarotFollowupOutput, type DrawnCard, type TarotDeepT, type TarotFollowupOut, type TarotKind, type TarotSituation } from "./spread";

/** 숫자 확률, 기간 예언, 장담 */
const PREDICTION = /\d+\s?%|\d+\s?(일|주|주일|개월|달|년)\s?(안|이내|뒤|후|만에|내)|(반드시|무조건|확실히|틀림없이|100%)\s?(다시\s?)?(만나|돌아오|돌아올|연락|재회|이어)/;
/** 차단 상황에서 다가가라는 말 */
const APPROACH = /(먼저\s?)?(연락|메시지|문자|전화|카톡|디엠|DM)(을|를)?\s?(해\s?보|보내\s?보|해도\s?괜찮|하세요|보내세요|시도)/gi;
/** "연락을 시도하기보다", "연락하지 마세요"처럼 하지 말라는 문장은 통과 */
const NOT_ADVICE = /^[^.!?\n]{0,12}(보다|말고|대신|마세요|말아|않|하지\s?마|멈추|그만)/;
const advisesApproach = (t: string) => [...t.matchAll(APPROACH)].some((m) => !NOT_ADVICE.test(t.slice((m.index ?? 0) + m[0].length)));

export function findTarotIssues(o: TarotDeepT, situation: TarotSituation): string[] {
  const texts = [o.headline, o.overview, o.interplay, o.theirHeart ?? "", o.answer, o.reflection, o.closing, ...o.advice, ...o.cards.flatMap((c) => [c.symbol, c.reading])];
  const issues: string[] = scanBannedTexts(texts.map((text) => ({ text }))).map((l) => `banned:${l}`);
  if (texts.some((t) => PREDICTION.test(t))) issues.push("prediction");
  if (situation === "blocked" && [...o.advice, o.answer, o.theirHeart ?? ""].some(advisesApproach)) issues.push("approach_when_blocked");
  if (texts.some(hasGarbledOrJargon)) issues.push("garbled_text");
  return issues;
}

export async function generateTarotDeep(
  input: { kind: TarotKind; situation: TarotSituation; question: string | null; cards: DrawnCard[] },
  callModel: CallModel, model?: string,
): Promise<{ output: TarotDeepT; meta: { attempts: number; failures: string[] } }> {
  const turns: ModelTurn[] = [{ role: "user", content: buildTarotInput(input) }];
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
    const issues = findTarotIssues(parsed.value, input.situation);
    if (parsed.value.cards.length !== input.cards.length) issues.push("card_count");
    if (!issues.length) return { output: parsed.value, meta: { attempts: attempt, failures } };
    failures.push(...issues.map((i) => `tarot:${i}`));
    turns.push(
      { role: "assistant", content: res.text },
      { role: "user", content: "확률·날짜·장담, 권하면 안 되는 조언, 또는 차단된 상황에서 다가가라는 말이 있었어요. 규칙에 맞게 고쳐서 전체 JSON을 다시 보내 주세요." },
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
      { role: "user", content: "확률·날짜·장담, 권하면 안 되는 조언, 차단 상황에서 다가가라는 말, 또는 빠진 마무리가 있었어요. 규칙에 맞게 고쳐서 전체 JSON을 다시 보내 주세요." },
    );
  }
  throw new AnalysisFailedError(failures.join(",") || "followup");
}
