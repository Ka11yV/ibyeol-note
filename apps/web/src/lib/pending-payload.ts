"use client";
/**
 * 결제 전까지 상세 분석에 쓸 "가린 대화"를 이 기기에만 잠시 보관한다.
 *
 * 왜: 서버는 대화를 저장하지 않는다(명세). 상세 분석은 결제가 확인된 뒤에만 돌리므로(비용 보호),
 * 결제 후 브라우저가 이 값을 서버로 한 번 더 보내야 한다.
 * 무엇: 브라우저에서 이미 이름·연락처를 가린 분석 요청(통계 + 대화 구간 + 질문 답). 원본 파일은 아니다.
 * 얼마나: 24시간. 리포트가 완성되거나, 결과를 지우거나, 기한이 지나면 지운다.
 * 저장소 접근이 막힌 환경(사생활 보호 모드 등)에서는 조용히 실패하고, 결제 후 파일을 다시 올리게 안내한다.
 */
const PREFIX = "reconnect:pending:";
const TTL_MS = 24 * 3600_000;

interface Stored { expiresAt: number; payload: unknown }

function purgeExpired() {
  try {
    const now = Date.now();
    for (let i = localStorage.length - 1; i >= 0; i--) {
      const key = localStorage.key(i);
      if (!key?.startsWith(PREFIX)) continue;
      try {
        const v = JSON.parse(localStorage.getItem(key) ?? "null") as Stored | null;
        if (!v || v.expiresAt < now) localStorage.removeItem(key);
      } catch { localStorage.removeItem(key); }
    }
  } catch { /* 저장소 접근 불가 */ }
}

export function savePendingPayload(id: string, payload: unknown): boolean {
  purgeExpired();
  try {
    localStorage.setItem(PREFIX + id, JSON.stringify({ expiresAt: Date.now() + TTL_MS, payload } satisfies Stored));
    return true;
  } catch {
    return false;
  }
}

export function loadPendingPayload(id: string): unknown | null {
  purgeExpired();
  try {
    const v = JSON.parse(localStorage.getItem(PREFIX + id) ?? "null") as Stored | null;
    return v && v.expiresAt >= Date.now() ? v.payload : null;
  } catch {
    return null;
  }
}

export function clearPendingPayload(id: string) {
  try { localStorage.removeItem(PREFIX + id); } catch { /* 무시 */ }
}
