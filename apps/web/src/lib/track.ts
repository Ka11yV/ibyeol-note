"use client";
/**
 * 단계 기록 (익명). 탭마다 임시 번호를 sessionStorage 에 만들어 쓰고, 탭을 닫으면 사라진다.
 * 같은 탭에서 같은 단계는 한 번만 보낸다. 실패해도 화면에는 영향 없음.
 */
import type { EventStep } from "./events";

const KEY = "ib:sid";
const sent = new Set<string>();

function sid(): string | null {
  try {
    let v = sessionStorage.getItem(KEY);
    if (!v) {
      const b = new Uint8Array(10); crypto.getRandomValues(b);
      v = Array.from(b, (x) => x.toString(16).padStart(2, "0")).join("");
      sessionStorage.setItem(KEY, v);
    }
    return v;
  } catch { return null; }
}

export function track(step: EventStep, detail = "") {
  const key = `${step}:${detail}`;
  if (sent.has(key)) return;
  sent.add(key);
  const s = sid();
  if (!s) return;
  const body = JSON.stringify({ sid: s, step, detail });
  try {
    if (navigator.sendBeacon?.(new URL("/api/events", location.href), new Blob([body], { type: "application/json" }))) return;
  } catch { /* fetch 로 */ }
  void fetch("/api/events", { method: "POST", headers: { "Content-Type": "application/json" }, body, keepalive: true }).catch(() => {});
}
