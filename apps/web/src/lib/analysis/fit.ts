/**
 * 토큰 상한 (명세 9-1): 구간 메시지가 너무 길면 오래된 갈등 구간부터 줄인다.
 * 한국어는 대략 1글자 ≈ 1토큰 이하라 글자 수로 보수적으로 추정한다.
 */
import type { SegmentInput } from "./schema";

export const MAX_INPUT_CHARS = 30_000;
export const MAX_MESSAGE_CHARS_FOR_AI = 400;

const size = (segs: SegmentInput[]) =>
  segs.reduce((n, s) => n + s.label.length + s.messages.reduce((k, m) => k + m.text.length + 24, 0), 0);

export function fitSegments(segments: SegmentInput[], maxChars = MAX_INPUT_CHARS): SegmentInput[] {
  // 아주 긴 메시지 한 개가 예산을 다 먹지 않게 자른다
  let segs = segments.map((s) => ({
    ...s,
    messages: s.messages.map((m) =>
      m.text.length > MAX_MESSAGE_CHARS_FOR_AI ? { ...m, text: m.text.slice(0, MAX_MESSAGE_CHARS_FOR_AI) + "…" } : m,
    ),
  }));

  // 1) 오래된 갈등 구간부터 제거 (extractKeySegments는 갈등 구간을 시간순으로 넣는다)
  while (size(segs) > maxChars) {
    const idx = segs.findIndex((s) => s.label !== "최근 대화");
    if (idx === -1 || segs.length === 1) break;
    segs = segs.filter((_, i) => i !== idx);
  }
  // 2) 그래도 넘치면 남은 구간의 앞쪽(오래된) 메시지부터 자른다
  for (const s of segs) {
    while (size(segs) > maxChars && s.messages.length > 1) s.messages = s.messages.slice(1);
  }
  return segs;
}
