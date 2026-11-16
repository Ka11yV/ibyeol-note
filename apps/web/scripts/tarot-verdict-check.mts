/**
 * 개발 확인용: 카드 판정과 실제 모델 풀이가 맞물리는지 몇 가지 상황으로 돌려 본다. DB는 쓰지 않는다.
 * 사용법: pnpm tsx --env-file-if-exists=.env.local scripts/tarot-verdict-check.mts
 */
import { generateTarotDeep, generateTarotFollowup, generateTarotPreview } from "../src/lib/tarot/deep";
import { createOpenAICaller, DEFAULT_MODEL } from "../src/lib/analysis/openai-client";
import { SUMMARY_MODEL_DEFAULT } from "../src/lib/analysis/generate";
import { computeVerdict } from "../src/lib/tarot/verdict";
import type { DrawnCard, TarotContext, TarotKind, TarotSituation } from "../src/lib/tarot/spread";

const c = (n: number, reversed = false): DrawnCard => ({ n, reversed });
const CASES: { name: string; kind: TarotKind; situation: TarotSituation; cards: DrawnCard[]; follow?: string; context?: TarotContext }[] = [
  { name: "상황-후회", kind: "reunion", situation: "broke_up", cards: [c(16), c(12), c(17), c(2), c(15)], context: { together: "1to3y", since: "1to4w", ender: "them", feeling: "regret" } },
  { name: "상황-그리움", kind: "their_heart", situation: "no_contact", cards: [c(6), c(17), c(19), c(3), c(9)], context: { together: "lt3m", since: "1to6m", feeling: "miss" } },
  { name: "재회-아직", kind: "reunion", situation: "broke_up", cards: [c(16), c(12), c(17), c(2), c(15)], follow: "제가 먼저 연락해도 될까요?" },
  { name: "마음-예", kind: "their_heart", situation: "no_contact", cards: [c(6), c(17), c(19), c(3), c(9)] },
  { name: "재회-닫힘", kind: "reunion", situation: "broke_up", cards: [c(13), c(16), c(16, true), c(9, true), c(15)] },
  { name: "차단", kind: "reunion", situation: "blocked", cards: [c(6), c(17), c(19), c(3), c(9)] },
];
const call = createOpenAICaller();
const big = process.env.OPENAI_TAROT_MODEL || process.env.OPENAI_MODEL || DEFAULT_MODEL;
const small = process.env.OPENAI_SUMMARY_MODEL || SUMMARY_MODEL_DEFAULT;
await Promise.all(CASES.filter((k) => !process.env.ONLY || k.name === process.env.ONLY).map(async (k) => {
  const v = computeVerdict(k.cards, k.kind, k.situation);
  const input = { kind: k.kind, situation: k.situation, question: null, cards: k.cards, context: k.context ?? null };
  const pv = await generateTarotPreview(input, call, small);
  const dp = await generateTarotDeep({ ...input, preview: pv.output }, call, big);
  let fu = "";
  if (k.follow) {
    const f = await generateTarotFollowup({ kind: k.kind, situation: k.situation, cards: k.cards, readingSummary: `${dp.output.headline} ${dp.output.answer}`,
      previous: [], question: k.follow, clarifier: c(7), isLast: false, verdict: v }, call, big);
    fu = `\n[이어서 묻기: ${k.follow}] ${f.output.answer}  (실패: ${f.meta.failures.join(",") || "없음"})`;
  }
  console.log(`\n===== ${k.name} | 판정 ${v.label} ${v.tempo ? `· ${v.tempo.label}` : ""} (점수 ${v.score})
[미리보기 story] ${pv.output.story}  (실패: ${pv.meta.failures.join(",") || "없음"})
[verdictWhy] ${dp.output.verdictWhy}
[answer] ${dp.output.answer}
[overview] ${dp.output.overview}
[지나온 흐름] ${dp.output.cards[0].reading}
[advice] ${dp.output.advice.join(" / ")}  (실패: ${dp.meta.failures.join(",") || "없음"})${fu}`);
}));
