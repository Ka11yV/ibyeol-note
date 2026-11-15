/**
 * 이 기기에서 본 타로 목록 (브라우저 저장소). 서버에는 목록이 없다 — 로그인이 없어서 링크(토큰)를 아는 기기만 다시 열 수 있다.
 * 저장소를 못 쓰는 환경(사파리 개인정보 보호 등)에서는 조용히 아무것도 하지 않는다.
 */
const KEY = "ibyeolnote:recent-tarot";
const MAX = 20;

export interface RecentTarot { id: string; token: string; createdAt: string; question: string; cards: number[] }

export function loadRecentTarot(): RecentTarot[] {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? "[]") as RecentTarot[];
    return Array.isArray(v) ? v : [];
  } catch { return []; }
}

export function saveRecentTarot(item: RecentTarot) {
  try {
    const list = [item, ...loadRecentTarot().filter((r) => r.id !== item.id)].slice(0, MAX);
    localStorage.setItem(KEY, JSON.stringify(list));
  } catch { /* 무시 */ }
}

export function removeRecentTarot(ids: string[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(loadRecentTarot().filter((r) => !ids.includes(r.id))));
  } catch { /* 무시 */ }
}
