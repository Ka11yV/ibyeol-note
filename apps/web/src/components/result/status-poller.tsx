"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

/**
 * 분석 상태를 폴링하고, 바뀌면 서버 컴포넌트를 다시 그린다 (명세 9-4).
 * 무료 요약(status)과 결제 후 상세 분석(reportState) 둘 다 본다.
 */
export function StatusPoller({ id, token, status, reportState, intervalMs = 3000 }: {
  id: string; token: string; status: string; reportState: string; intervalMs?: number;
}) {
  const router = useRouter();
  useEffect(() => {
    let stopped = false;
    let timer: ReturnType<typeof setTimeout>;
    const tick = async () => {
      try {
        const res = await fetch(`/api/analyses/${id}?t=${encodeURIComponent(token)}`, { cache: "no-store" });
        if (res.ok) {
          const v = (await res.json()) as { status: string; reportState: string };
          if (v.status !== status || v.reportState !== reportState) { router.refresh(); return; }
        }
      } catch { /* 네트워크 일시 오류: 다음 주기에 재시도 */ }
      if (!stopped) timer = setTimeout(tick, intervalMs);
    };
    timer = setTimeout(tick, intervalMs);
    return () => { stopped = true; clearTimeout(timer); };
  }, [id, token, status, reportState, intervalMs, router]);
  return null;
}
