"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, House, Layers, NotebookPen } from "lucide-react";
import { cn } from "@/lib/utils";

const ITEMS = [
  { href: "/", label: "홈", icon: House },
  { href: "/analyze", label: "대화 분석", icon: NotebookPen },
  { href: "/tarot", label: "타로", icon: Layers },
  { href: "/guide", label: "심리 노트", icon: BookOpen },
];

/** 결과·결제·업로드처럼 화면 아래에 자기 버튼이 있는 흐름에서는 탭바를 숨긴다 */
const HIDE = [/^\/analyze\/.+/, /^\/r\//, /^\/checkout/, /^\/tarot\/r\//, /^\/owner/];

export function BottomNav() {
  const pathname = usePathname();
  if (HIDE.some((r) => r.test(pathname))) return null;
  const active = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));
  return (
    <>
      {/* 탭바에 가려지지 않게 맨 아래에 같은 높이만큼 비워 둔다 */}
      <div className="h-[calc(60px+env(safe-area-inset-bottom))] shrink-0 md:hidden" aria-hidden />
      <nav aria-label="주요 메뉴" className="fixed inset-x-0 bottom-0 z-40 mx-auto max-w-[448px] md:hidden border-t border-border bg-background/95 pb-[env(safe-area-inset-bottom)] backdrop-blur">
        <ul className="grid h-[60px] grid-cols-4">
          {ITEMS.map(({ href, label, icon: Icon }) => (
            <li key={href}>
              <Link
                href={href}
                aria-current={active(href) ? "page" : undefined}
                className={cn(
                  "flex h-full flex-col items-center justify-center gap-1 text-[11px] transition-colors",
                  active(href) ? "font-semibold text-foreground" : "text-muted-foreground hover:text-foreground",
                )}
              >
                <Icon className="size-[22px]" strokeWidth={active(href) ? 1.9 : 1.5} aria-hidden />
                {label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </>
  );
}
