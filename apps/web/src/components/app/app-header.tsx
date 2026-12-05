"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { cn } from "@/lib/utils";

const MENU: { href: string; label: string; sub: string }[] = [
  { href: "/analyze", label: "대화 분석", sub: "카톡 대화로 두 사람의 고리를 읽어요" },
  { href: "/sample", label: "리포트 예시", sub: "지어낸 대화로 만든 전체 리포트" },
  { href: "/tarot", label: "이별 타로", sub: "그 사람과 재회할 수 있을까요?" },
  { href: "/tests", label: "심리 테스트", sub: "그 사람은 진짜 나를 좋아했을까? 2분 테스트" },
  { href: "/sound", label: "재회 주파수", sub: "오늘 밤 사연에 맞춘 아련한 피아노" },
  { href: "/guide", label: "심리 노트", sub: "연애와 이별을 심리학으로 읽어요" },
];

/** 위 고정 헤더: 왼쪽 이름, 오른쪽 메뉴. 메뉴는 헤더 아래로 펼쳐지는 목록 */
export function AppHeader({ aside }: { aside?: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header className="sticky top-0 z-50 bg-background/95 backdrop-blur">
      <div className="flex h-[52px] items-center justify-between pl-5 pr-2 md:mx-auto md:h-16 md:max-w-5xl md:px-8">
        <Link href="/" className="font-serif text-[19px] font-bold tracking-[-0.01em] md:text-[22px]">이별노트</Link>
        {/* 컴퓨터: 메뉴를 펼쳐 둔다 */}
        <nav aria-label="주요 메뉴" className="hidden items-center gap-7 md:flex">
          {MENU.map((m) => (
            <Link key={m.href} href={m.href} aria-current={pathname.startsWith(m.href) ? "page" : undefined}
              className={cn("text-[15px] transition-colors hover:text-foreground", pathname.startsWith(m.href) ? "font-semibold text-foreground" : "text-secondary-foreground")}>
              {m.label}
            </Link>
          ))}
          <Link href="/analyze" className="flex h-10 items-center rounded-full bg-primary px-5 text-[14px] font-semibold text-primary-foreground transition-opacity hover:opacity-90">
            무료로 1장 읽어 보기
          </Link>
        </nav>
        <div className="flex items-center gap-1 md:hidden">
          {aside && <span className="pr-2 text-xs text-muted-foreground">{aside}</span>}
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="site-menu"
            aria-label={open ? "메뉴 닫기" : "메뉴 열기"}
            className="flex size-10 items-center justify-center rounded-lg text-foreground transition-colors hover:bg-muted focus-visible:outline-2"
          >
            {open ? <X className="size-[22px]" strokeWidth={1.5} /> : <Menu className="size-[22px]" strokeWidth={1.5} />}
          </button>
        </div>
      </div>
      {open && (
        <div className="md:hidden">
        <>
          <button type="button" aria-label="메뉴 닫기" tabIndex={-1} onClick={() => setOpen(false)}
            className="fixed inset-0 top-[52px] -z-10 cursor-default bg-foreground/20" />
          <nav id="site-menu" aria-label="전체 메뉴" className="border-b border-border bg-background px-5 pb-5 pt-1 shadow-[0_12px_24px_-16px_oklch(0.25_0.012_50/30%)]">
            <ul className="flex flex-col">
              {MENU.map((m) => (
                <li key={m.href}>
                  <Link href={m.href} className={cn(
                    "flex flex-col gap-0.5 border-b border-border py-3.5",
                    pathname.startsWith(m.href) && "text-primary",
                  )}>
                    <span className="text-[17px] font-semibold">{m.label}</span>
                    <span className="text-sm text-muted-foreground">{m.sub}</span>
                  </Link>
                </li>
              ))}
            </ul>
            <Link href="/analyze" className="mt-4 flex h-12 items-center justify-center rounded-xl bg-primary text-[16px] font-semibold text-primary-foreground">
              무료로 1장 읽어 보기
            </Link>
          </nav>
        </>
        </div>
      )}
    </header>
  );
}
