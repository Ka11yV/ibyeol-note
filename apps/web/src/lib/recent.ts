"use client";
/** 같은 브라우저에서 결과를 다시 찾기 위한 최근 분석 목록 (명세 3-1). 저장소가 막혀 있어도 동작해야 한다 */
const KEY = "reconnect.recent";
const MAX = 10;

export interface RecentItem { id: string; token: string; createdAt: string }

export function loadRecent(): RecentItem[] {
  try {
    const raw = localStorage.getItem(KEY);
    const list = raw ? (JSON.parse(raw) as RecentItem[]) : [];
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

export function saveRecent(item: RecentItem) {
  try {
    const list = [item, ...loadRecent().filter((r) => r.id !== item.id)].slice(0, MAX);
    localStorage.setItem(KEY, JSON.stringify(list));
  } catch {
    /* 사파리 개인정보 보호 모드 등: 무시 */
  }
}

export function removeRecent(ids: string | string[]) {
  const drop = Array.isArray(ids) ? ids : [ids];
  try {
    localStorage.setItem(KEY, JSON.stringify(loadRecent().filter((r) => !drop.includes(r.id))));
  } catch {
    /* 무시 */
  }
}

export { resultPath } from "./recent-path";
