"use client";

import { useEffect, useState } from "react";
import { ChevronDown, List } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * 리포트 어디서든 여는 목차: 화면 위쪽에 고정된 버튼. 페이지 안의 [data-toc] 칸을 모아 바로 가는 링크로 보여 주고,
 * 지금 읽는 칸을 표시한다. 칸이 3개 미만이면(분석 중 화면 등) 보이지 않는다.
 */
export function PageToc({ variant = "top" }: { variant?: "top" | "side" }) {
  const [items, setItems] = useState<{ id: string; label: string }[]>([]);
  const [open, setOpen] = useState(false);
  const [current, setCurrent] = useState<string | null>(null);

  useEffect(() => {
    const els = Array.from(document.querySelectorAll<HTMLElement>("main [data-toc]"));
    els.forEach((el, i) => { if (!el.id) el.id = `toc-${i}`; });
    setItems(els.map((el) => ({ id: el.id, label: el.dataset.toc ?? "" })).filter((x) => x.label));
    const io = new IntersectionObserver((entries) => {
      const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
      if (visible) setCurrent((visible.target as HTMLElement).id);
    }, { rootMargin: "-80px 0px -60% 0px" });
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  if (items.length < 3) return null;
  const now = items.find((x) => x.id === current);

  // 컴퓨터: 왼쪽에 늘 펼쳐 둔 목록 (스크롤해도 따라온다)
  if (variant === "side") {
    return (
      <nav aria-label="리포트 목차" className="flex max-h-[calc(100dvh-120px)] flex-col gap-2 overflow-y-auto pr-2">
        <span className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground"><List className="size-3.5" strokeWidth={1.75} aria-hidden />목차</span>
        <ol className="flex flex-col border-l border-border">
          {items.map((x) => (
            <li key={x.id}>
              <a href={`#${x.id}`} aria-current={x.id === current ? "location" : undefined}
                className={cn("-ml-px block border-l-2 py-1.5 pl-3 text-[13px] leading-5 transition-colors hover:text-foreground",
                  x.id === current ? "border-primary font-semibold text-foreground" : "border-transparent text-muted-foreground")}>
                {x.label}
              </a>
            </li>
          ))}
        </ol>
      </nav>
    );
  }

  return (
    <div className="sticky top-[60px] z-30 -mx-1 md:top-[72px]">
      <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} aria-controls="page-toc"
        className="flex h-10 w-full items-center gap-2 rounded-full bg-background/95 px-4 text-left text-[14px] shadow-[0_6px_18px_-12px_oklch(0.25_0.012_50/45%)] ring-1 ring-border backdrop-blur">
        <List className="size-4 shrink-0 text-muted-foreground" strokeWidth={1.75} aria-hidden />
        <span className="shrink-0 font-semibold">목차</span>
        <span className="min-w-0 flex-1 truncate text-muted-foreground">{now ? now.label : "눌러서 원하는 장으로 이동"}</span>
        <ChevronDown className={cn("size-4 shrink-0 text-muted-foreground transition-transform", open && "rotate-180")} strokeWidth={1.75} aria-hidden />
      </button>
      {open && (
        <>
          <button type="button" aria-label="목차 닫기" tabIndex={-1} onClick={() => setOpen(false)} className="fixed inset-0 -z-10 cursor-default" />
          <nav id="page-toc" aria-label="리포트 목차"
            className="mt-2 max-h-[60vh] overflow-y-auto rounded-2xl bg-background p-2 shadow-[0_16px_40px_-18px_oklch(0.25_0.012_50/45%)] ring-1 ring-border">
            <ol className="flex flex-col">
              {items.map((x) => (
                <li key={x.id}>
                  <a href={`#${x.id}`} onClick={() => setOpen(false)} aria-current={x.id === current ? "location" : undefined}
                    className={cn("block rounded-xl px-3 py-2.5 text-[15px] leading-6 transition-colors hover:bg-muted",
                      x.id === current ? "bg-muted font-semibold text-foreground" : "text-secondary-foreground")}>
                    {x.label}
                  </a>
                </li>
              ))}
            </ol>
          </nav>
        </>
      )}
    </div>
  );
}
