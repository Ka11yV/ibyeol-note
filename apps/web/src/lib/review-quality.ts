/**
 * 후기 쿠폰 기준: '성의 있게 쓴 글'인지 길이와 다양성만 본다. 좋은 평가인지 나쁜 평가인지는 보지 않는다
 * (좋은 후기에만 보상을 주면 후기 조작이 된다). 브라우저(글자 수 안내)와 서버(실제 판정)가 같은 함수를 쓴다.
 */
export const MIN_REVIEW_CHARS = 20;

/** 셀 때 빼는 것: 공백, 자음·모음만 쓴 글자(ㅋㅋ, ㅠㅠ), 문장부호·이모지, 같은 글자 3번 넘게 반복 */
export function effectiveText(s: string): string {
  return s
    .normalize("NFC")
    .replace(/[ㄱ-ㆎ]/g, "")              // ㄱ-ㅎ, ㅏ-ㅣ
    .replace(/[^\p{L}\p{N}]/gu, "")               // 공백·문장부호·이모지
    .replace(/(.)\1{2,}/gu, "$1$1");              // 같은 글자 반복은 두 번까지만
}

export type ReviewQuality = { ok: true; count: number } | { ok: false; count: number; reason: "short" | "repetitive" | "gibberish" };

export function reviewQuality(raw: string | undefined | null): ReviewQuality {
  const text = (raw ?? "").trim();
  const eff = effectiveText(text);
  const count = eff.length;
  if (count < MIN_REVIEW_CHARS) return { ok: false, count, reason: "short" };
  // 서로 다른 글자가 너무 적으면 (같은 말만 되풀이)
  if (new Set(eff).size < 10) return { ok: false, count, reason: "repetitive" };
  // 같은 단어만 되풀이 ("좋아요 좋아요 좋아요")
  const words = text.split(/\s+/).map((w) => effectiveText(w)).filter(Boolean);
  if (words.length >= 3 && new Set(words).size <= Math.ceil(words.length / 3)) return { ok: false, count, reason: "repetitive" };
  // 한글이 거의 없고 단어도 몇 개 안 되는 글 (asdfqwer…, 숫자 나열)
  const hangul = (eff.match(/[가-힣]/g) ?? []).length;
  if (hangul < count * 0.3 && words.length < 4) return { ok: false, count, reason: "gibberish" };
  return { ok: true, count };
}
