/**
 * 카드의 답(판정)과 속도. AI가 아니라 뽑힌 카드로 계산한다 → 같은 카드면 같은 답, 듣기 좋은 쪽으로 치우치지 않는다.
 *
 * - 카드마다 전통적인 예/아직/아니오 성향(정방향·역방향)을 두고, 자리마다 무게를 달리해 더한다.
 *   나의 현재 0.5 · 상대의 현재 1.5 · 재회를 방해하는 것(아직·아니오일 때만 감점) · 해결책 1 · 우리의 미래 2
 * - 속도는 '우리의 미래' 카드로: 움직임이 큰 카드는 빠르게, 머무는 카드는 천천히, 역방향이면 아직 멈춰 있음.
 * - 차단당한 상황은 카드와 상관없이 '내 마음을 돌볼 때' (상대의 분명한 뜻이 카드보다 먼저). 속도도 보여 주지 않는다.
 * 확률·날짜는 만들지 않는다. 판정은 '재미로 보는 카드의 답'이다.
 */
import type { DrawnCard, TarotKind, TarotSituation } from "./spread";
import { MINOR_FAST, MINOR_LEAN } from "./minor-cards";

export type Lean = "yes" | "wait" | "no";
export type VerdictKey = Lean | "blocked";
export type TempoKey = "fast" | "slow" | "stalled";

/** [정방향, 역방향] */
export const LEAN: Record<number, [Lean, Lean]> = {
  0: ["yes", "no"],     // 바보: 새 출발 / 무모함
  1: ["yes", "no"],     // 마법사
  2: ["wait", "no"],    // 여사제: 숨은 마음, 기다림
  3: ["yes", "wait"],   // 여황제
  4: ["yes", "no"],     // 황제
  5: ["yes", "no"],     // 교황: 약속
  6: ["yes", "no"],     // 연인
  7: ["yes", "no"],     // 전차
  8: ["yes", "wait"],   // 힘
  9: ["wait", "no"],    // 은둔자
  10: ["yes", "no"],    // 운명의 수레바퀴
  11: ["wait", "no"],   // 정의
  12: ["wait", "no"],   // 매달린 사람
  13: ["no", "wait"],   // 죽음: 끝 / 끝을 붙잡음
  14: ["yes", "wait"],  // 절제
  15: ["no", "wait"],   // 악마: 집착 / 풀려남
  16: ["no", "no"],     // 탑
  17: ["yes", "wait"],  // 별
  18: ["wait", "wait"], // 달
  19: ["yes", "yes"],   // 태양
  20: ["yes", "wait"],  // 심판: 다시 깨어남
  21: ["yes", "wait"],  // 세계
};

/** 정방향일 때 '우리의 미래' 자리의 속도 (역방향은 멈춤) */
const FAST = new Set([0, 1, 7, 10, 16, 19, 20, ...MINOR_FAST]);

/** 자리별 무게 (2번 자리 = 재회를 방해하는 것은 감점만) */
const WEIGHT = [0.5, 1.5, 0, 1, 2] as const;
const OBSTACLE_AT = 2;
const VALUE: Record<Lean, number> = { yes: 1, wait: 0, no: -1 };
const OBSTACLE: Record<Lean, number> = { yes: 0, wait: -0.5, no: -1 };

export const VERDICT_LABEL: Record<TarotKind, Record<Lean, string>> = {
  reunion: { yes: "열려 있어요", wait: "아직이에요", no: "닫혀 있어요" },
  their_heart: { yes: "마음이 남아 있는 쪽이에요", wait: "마음이 엇갈리는 중이에요", no: "마음이 멀어진 쪽이에요" },
  for_me: { yes: "나아갈 때예요", wait: "멈추고 돌볼 때예요", no: "내려놓을 때예요" },
  custom: { yes: "'예'에 가까워요", wait: "아직이에요", no: "'아니오'에 가까워요" },
};
export const BLOCKED_LABEL = "지금은 내 마음을 돌볼 때예요";
export const TEMPO_LABEL: Record<TempoKey, string> = { fast: "빠르게 움직여요", slow: "천천히 와요", stalled: "아직 멈춰 있어요" };

export interface TarotVerdict {
  key: VerdictKey;
  label: string;
  tempo: { key: TempoKey; label: string } | null;
  /** 디버깅·테스트용 점수 (화면에는 쓰지 않음) */
  score: number;
}

export const leanOf = (d: DrawnCard): Lean => (LEAN[d.n] ?? MINOR_LEAN[d.n])[d.reversed ? 1 : 0];

export function verdictScore(cards: DrawnCard[]): number {
  let s = 0;
  cards.forEach((d, i) => {
    if (i === OBSTACLE_AT) s += OBSTACLE[leanOf(d)];
    else if (i < WEIGHT.length) s += WEIGHT[i] * VALUE[leanOf(d)];
  });
  return Math.round(s * 10) / 10;
}

export function computeVerdict(cards: DrawnCard[], kind: TarotKind, situation: TarotSituation): TarotVerdict {
  const score = verdictScore(cards);
  if (situation === "blocked") return { key: "blocked", label: BLOCKED_LABEL, tempo: null, score };
  const key: Lean = score >= 1.5 ? "yes" : score <= -1.5 ? "no" : "wait";
  const future = cards[4] ?? cards[cards.length - 1];
  const tempoKey: TempoKey | null = key === "no" || !future ? null : future.reversed ? "stalled" : FAST.has(future.n) ? "fast" : "slow";
  return { key, label: VERDICT_LABEL[kind][key], tempo: tempoKey ? { key: tempoKey, label: TEMPO_LABEL[tempoKey] } : null, score };
}

/** 풀이의 첫 문장에 판정이 분명히 들어갔는지 확인할 낱말 */
const CUE: Record<TarotKind, Record<Lean, string[]>> = {
  reunion: { yes: ["열려"], wait: ["아직"], no: ["닫혀", "닫힌"] },
  their_heart: { yes: ["남아"], wait: ["엇갈"], no: ["멀어"] },
  for_me: { yes: ["나아갈", "나아가"], wait: ["멈추", "멈춰", "돌볼"], no: ["내려놓"] },
  custom: { yes: ["'예'", "예에", "예 쪽"], wait: ["아직"], no: ["아니오"] },
};

/** 첫 문장이 판정을 말하는가 (차단 상황은 판정 대신 돌봄이라 검사하지 않음) */
export function statesVerdictFirst(answer: string, v: TarotVerdict, kind: TarotKind): boolean {
  if (v.key === "blocked") return true;
  const first = answer.replace(/\s+/g, " ").trim().split(/(?<=[.?!])\s/)[0] ?? "";
  return CUE[kind][v.key].some((c) => first.includes(c));
}

/** 둘러 말하는 말이 너무 많은가 */
export function hedgeCount(text: string): number {
  return (text.match(/수도 있|흐름|에너지/g) ?? []).length;
}

/** 프롬프트에 넣을 판정 설명 */
export function verdictForPrompt(v: TarotVerdict): string {
  const meaning = { yes: "긍정 쪽", wait: "아직(조건이 바뀌어야 움직임)", no: "부정 쪽", blocked: "차단 상황: 판정 대신 내 마음을 돌보는 쪽" }[v.key];
  return `판정: "${v.label}" (${meaning})${v.tempo ? `\n속도: "${v.tempo.label}"` : ""}`;
}
