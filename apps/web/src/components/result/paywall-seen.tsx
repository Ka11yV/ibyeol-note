"use client";

import { useEffect, useRef } from "react";

/** 결제 안내가 화면에 절반 이상 들어오면 한 번 알린다 (결제 전환 측정, 내용 없음) */
export function PaywallSeen({ id, token }: { id: string; token: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const target = ref.current?.parentElement;
    if (!target) return;
    const io = new IntersectionObserver((entries) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      io.disconnect();
      void fetch("/api/funnel", {
        method: "POST", headers: { "Content-Type": "application/json" }, keepalive: true,
        body: JSON.stringify({ id, t: token, step: "paywall_viewed" }),
      }).catch(() => {});
    }, { threshold: 0.3 });
    io.observe(target);
    return () => io.disconnect();
  }, [id, token]);
  return <span ref={ref} hidden />;
}
