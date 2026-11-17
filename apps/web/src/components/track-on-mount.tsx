"use client";
import { useEffect } from "react";
import type { EventStep } from "@/lib/events";
import { track } from "@/lib/track";

/** 화면이 열리면 단계 하나를 기록한다 (서버 화면에서 쓰는 용도) */
export function TrackOnMount({ step, detail = "" }: { step: EventStep; detail?: string }) {
  useEffect(() => { track(step, detail); }, [step, detail]);
  return null;
}

/** 무료 부분을 어디까지 읽었는지: 부모 요소의 25·50·75·100% 지점이 화면 아래를 지나면 기록 */
export function ReadDepth() {
  useEffect(() => {
    const el = document.getElementById("free-part");
    if (!el) return;
    track("free_view");
    const marks = [25, 50, 75, 100];
    let frame = 0;
    const check = () => {
      frame = 0;
      const r = el.getBoundingClientRect();
      const seen = Math.min(1, Math.max(0, (window.innerHeight - r.top) / r.height));
      for (const m of marks) if (seen * 100 >= m) track("read_depth", String(m));
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(check); };
    check();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => { window.removeEventListener("scroll", onScroll); cancelAnimationFrame(frame); };
  }, []);
  return null;
}
