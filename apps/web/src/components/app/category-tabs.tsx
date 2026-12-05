"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const TABS = [
  { href: "/", label: "전체" },
  { href: "/tests", label: "심리 테스트" },
  { href: "/analyze", label: "대화 분석" },
  { href: "/tarot", label: "이별 타로" },
  { href: "/sound", label: "재회 주파수" },
  { href: "/guide", label: "심리 노트" },
];

/** 헤더 아래 붙는 카테고리 칩. 고른 칩은 진한 바탕 */
export function CategoryTabs() {
  const pathname = usePathname();
  const active = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));
  return (
    <nav aria-label="카테고리" className="sticky top-[52px] z-40 border-b border-border bg-background/95 backdrop-blur md:hidden">
      <ul className="no-scrollbar flex gap-2 overflow-x-auto px-5 pb-3 pt-1">
        {TABS.map((t) => (
          <li key={t.href} className="shrink-0">
            <Link
              href={t.href}
              aria-current={active(t.href) ? "page" : undefined}
              className={cn(
                "flex h-9 items-center rounded-full px-4 text-[15px] transition-colors",
                active(t.href)
                  ? "bg-foreground font-semibold text-background"
                  : "text-secondary-foreground ring-1 ring-inset ring-border hover:bg-muted",
              )}
            >
              {t.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
