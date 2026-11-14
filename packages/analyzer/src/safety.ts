/**
 * 자해·자살 관련 표현 감지 (명세 3-4).
 * 리포트와 별개로 도움 기관 안내 배너를 띄우는 용도라, 놓치는 것보다 과하게 잡는 쪽을 택한다.
 * 감지 여부(boolean)만 쓰고 어떤 문장이 걸렸는지는 저장·로그하지 않는다.
 */
const SELF_HARM = new RegExp(
  [
    "죽고\\s?싶", "죽어\\s?버리", "죽을\\s?거야", "자살", "극단적\\s?(선택|생각)", "살기\\s?싫",
    "살고\\s?싶지\\s?않", "사라지고\\s?싶", "없어지고\\s?싶", "자해", "손목을?\\s?(긋|그어)",
    "뛰어\\s?내리", "목숨을?\\s?끊", "유서", "삶을?\\s?끝내", "다\\s?끝내고\\s?싶",
  ].join("|"),
);

export function containsSelfHarm(text: string): boolean {
  return SELF_HARM.test(text);
}

export function detectSelfHarm(texts: Iterable<string>): boolean {
  for (const t of texts) if (SELF_HARM.test(t)) return true;
  return false;
}
