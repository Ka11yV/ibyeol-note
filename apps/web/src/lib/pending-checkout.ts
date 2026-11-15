"use client";
/**
 * 그로블 결제창으로 떠나기 전, 돌아왔을 때 어느 결과로 갈지 이 기기에 적어 둔다.
 * 그로블의 '결제 후 이동 페이지'는 상품마다 고정 주소라 주문 정보가 붙지 않기 때문이다.
 * 접근 토큰은 이 기기에만 남고 그로블로는 가지 않는다. 6시간 뒤 무효.
 */
const KEY = "reconnect:checkout";
const TTL_MS = 6 * 3600_000;

/** kind: 무엇을 결제했는지 (상세 리포트 / 타로 깊은 풀이). 예전 기록에는 없어서 report로 본다 */
export interface PendingCheckout { id: string; token: string; orderId: string; kind?: "report" | "tarot" }

export function savePendingCheckout(p: PendingCheckout) {
  try { localStorage.setItem(KEY, JSON.stringify({ ...p, expiresAt: Date.now() + TTL_MS })); } catch { /* 저장소 차단 */ }
}

export function loadPendingCheckout(): PendingCheckout | null {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? "null") as (PendingCheckout & { expiresAt: number }) | null;
    if (!v || v.expiresAt < Date.now()) return null;
    return { id: v.id, token: v.token, orderId: v.orderId, kind: v.kind ?? "report" };
  } catch {
    return null;
  }
}

export function clearPendingCheckout() {
  try { localStorage.removeItem(KEY); } catch { /* 무시 */ }
}
