"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

/** 분석이 끝날 때까지 상태를 폴링하고, 바뀌면 서버 컴포넌트를 다시 그린다 (명세 9-4) */
export function StatusPoller({ id, token, intervalMs = 3000 }: { id: string; token: string; intervalMs?: number }) {
  const router = useRouter();
  useEffect(() => {
    let stopped = false;
    const tick = async () => {
      try {
        const res = await fetch(`/api/analyses/${id}?t=${encodeURIComponent(token)}`, { cache: "no-store" });
        if (res.ok) {
          const { status } = (await res.json()) as { status: string };
          if (status === "ready" || status === "failed") { router.refresh(); return; }
        }
      } catch { /* 네트워크 일시 오류: 다음 주기에 재시도 */ }
      if (!stopped) timer = setTimeout(tick, intervalMs);
    };
    let timer = setTimeout(tick, intervalMs);
    return () => { stopped = true; clearTimeout(timer); };
  }, [id, token, intervalMs, router]);
  return null;
}
