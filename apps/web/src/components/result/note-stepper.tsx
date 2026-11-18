"use client";
/**
 * 결제 전 노트를 한 장씩 넘겨 읽기: 1장 → 2장(끊김) → 잠긴 장 + 결제.
 * 2장이 끊기는 순간이 한 화면의 끝이 되도록 한다. 결제 뒤에는 쓰지 않는다 (한 화면에 이어서 + 목차).
 * - 넘기면 노트 맨 위로 올리고, 브라우저 뒤로가기는 앞 장으로 (history state).
 * - 노트 안의 차례 링크(#ch-1, #ch-2, #ch-locked)는 해당 장으로 넘긴다.
 * - 측정: note_page(1·2·3), continue_click(p2·p3).
 */
import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { track } from "@/lib/track";
import { scrollToTopOf } from "@/lib/scroll";
import { cn } from "@/lib/utils";

const ANCHOR: Record<string, number> = { "#ch-1": 0, "#ch-2": 1, "#ch-locked": 2 };

export function NoteStepper({ pages, nextLabels }: { pages: React.ReactNode[]; nextLabels: string[] }) {
  const [i, setI] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const n = pages.length;

  useEffect(() => { track("note_page", String(i + 1)); }, [i]);

  const go = useCallback((to: number, push = true) => {
    const k = Math.max(0, Math.min(n - 1, to));
    setI(k);
    if (push) history.pushState({ ...(history.state ?? {}), ibNote: k }, "");
    scrollToTopOf(root.current);
  }, [n]);

  useEffect(() => {
    const onPop = (e: PopStateEvent) => {
      const k = (e.state as { ibNote?: number } | null)?.ibNote ?? 0;
      setI(k);
      scrollToTopOf(root.current);
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  // 차례 링크와 '이어서 읽기' 누름 측정
  const onClick = (e: React.MouseEvent) => {
    const a = (e.target as HTMLElement).closest("a");
    if (!a) return;
    const h = a.getAttribute("href") ?? "";
    if (h in ANCHOR) { e.preventDefault(); go(ANCHOR[h]); return; }
    if (h.startsWith("/checkout/")) track("continue_click", `p${i + 1}`);
  };

  return (
    <div ref={root} className="flex scroll-mt-24 flex-col gap-6" onClick={onClick}>
      <div className="flex items-center gap-3" aria-hidden>
        {pages.map((_, k) => (
          <span key={k} className={cn("h-1 flex-1 rounded-full transition-colors", k <= i ? "bg-primary" : "bg-muted")} />
        ))}
        <span className="text-xs tabular-nums text-muted-foreground">{i + 1} / {n}</span>
      </div>

      {/* 지금 장만 그린다 (차례·목차가 보이는 장만 가리키게) */}
      <div key={i} className="flex flex-col gap-10">{pages[i]}</div>

      <div className="flex items-center justify-between gap-3 pt-2">
        {i > 0 ? (
          <button type="button" onClick={() => go(i - 1)} className="flex items-center gap-1 py-2 text-sm text-muted-foreground hover:text-foreground">
            <ChevronLeft className="size-4" aria-hidden />이전
          </button>
        ) : <span />}
        {i < n - 1 && (
          <button type="button" onClick={() => go(i + 1)}
            className={cn("flex items-center justify-center gap-1 rounded-full text-[15px]",
              i === 0 ? "h-12 flex-1 bg-foreground px-6 text-background" : "py-2 text-muted-foreground underline-offset-4 hover:text-foreground hover:underline")}>
            {nextLabels[i]}<ChevronRight className="size-4" aria-hidden />
          </button>
        )}
      </div>
    </div>
  );
}
