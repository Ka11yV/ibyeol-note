"use client";

import { Children, useEffect, useRef, useState } from "react";

/** 옆으로 넘기는 첫 화면 배너. 손가락으로 밀고, 오른쪽 아래에 '1 / 3' */
export function BannerCarousel({ children, label }: { children: React.ReactNode; label: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [i, setI] = useState(0);
  const count = Children.count(children);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let frame = 0;
    const onScroll = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        setI(Math.round(el.scrollLeft / el.clientWidth));
      });
    };
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => { el.removeEventListener("scroll", onScroll); cancelAnimationFrame(frame); };
  }, []);

  const go = (n: number) => ref.current?.scrollTo({ left: n * ref.current.clientWidth, behavior: "smooth" });

  return (
    <section aria-roledescription="carousel" aria-label={label} className="relative">
      <div ref={ref} className="no-scrollbar flex snap-x snap-mandatory overflow-x-auto">
        {Children.map(children, (c, n) => (
          <div className="w-full shrink-0 snap-start" aria-roledescription="slide" aria-label={`${n + 1} / ${count}`}>{c}</div>
        ))}
      </div>
      <div className="pointer-events-none absolute bottom-4 right-4 flex items-center gap-1">
        <button type="button" onClick={() => go(Math.max(0, i - 1))} aria-label="이전 배너" className="pointer-events-auto sr-only focus:not-sr-only">이전</button>
        <span className="rounded-full bg-foreground/55 px-2.5 py-0.5 text-xs tabular-nums text-background">{i + 1} / {count}</span>
        <button type="button" onClick={() => go(Math.min(count - 1, i + 1))} aria-label="다음 배너" className="pointer-events-auto sr-only focus:not-sr-only">다음</button>
      </div>
    </section>
  );
}
