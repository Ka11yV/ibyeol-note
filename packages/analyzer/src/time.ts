/**
 * 시간 처리 유틸.
 *
 * 가정: 카톡 내보내기 파일의 시각은 기기 로컬 시각이며, 타깃 사용자는 한국에 있으므로 KST(UTC+9)로 본다.
 * 브라우저(KST)와 Cloudflare Worker(UTC)에서 같은 결과가 나오도록
 * 런타임 로컬 타임존(Date#getHours 등)은 절대 쓰지 않고 아래 헬퍼만 쓴다.
 */
const KST_OFFSET_MS = 9 * 60 * 60 * 1000;

/** KST 벽시계 시각 → 실제 시점(Date) */
export function kstDate(y: number, month1: number, d: number, h: number, mi: number): Date {
  return new Date(Date.UTC(y, month1 - 1, d, h, mi) - KST_OFFSET_MS);
}

const shifted = (d: Date) => new Date(d.getTime() + KST_OFFSET_MS);

export const kstHour = (d: Date): number => shifted(d).getUTCHours();

/** "2024-01" */
export function kstMonthKey(d: Date): string {
  const s = shifted(d);
  return `${s.getUTCFullYear()}-${String(s.getUTCMonth() + 1).padStart(2, "0")}`;
}

/** "2024-01-03T20:01:00+09:00" — AI 입력/화면 표시용 */
export function toKstIso(d: Date): string {
  return shifted(d).toISOString().replace(/\.\d{3}Z$/, "+09:00");
}
