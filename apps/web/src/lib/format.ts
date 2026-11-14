/** 분 → "3분", "2시간 10분", "1일 3시간" */
export function formatMinutes(min: number | null): string {
  if (min === null) return "—";
  if (min < 1) return "1분 미만";
  if (min < 60) return `${Math.round(min)}분`;
  if (min < 1440) {
    const h = Math.floor(min / 60), m = Math.round(min % 60);
    return m ? `${h}시간 ${m}분` : `${h}시간`;
  }
  const d = Math.floor(min / 1440), h = Math.round((min % 1440) / 60);
  return h ? `${d}일 ${h}시간` : `${d}일`;
}

export const pct = (r: number) => `${Math.round(r * 100)}%`;

/** "2024-01-03T20:01:00+09:00" → "2024.1.3" */
export function formatDate(iso: string): string {
  const [y, m, d] = iso.slice(0, 10).split("-").map(Number);
  return `${y}.${m}.${d}`;
}

/** "2024-01" → "24.1" */
export function formatMonth(key: string): string {
  const [y, m] = key.split("-");
  return `${y.slice(2)}.${Number(m)}`;
}
