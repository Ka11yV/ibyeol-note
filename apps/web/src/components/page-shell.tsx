import Link from "next/link";
import { SiteFooter } from "@/components/legal/site-footer";
import { cn } from "@/lib/utils";

/** wide: 리포트처럼 데스크톱에서 노트 여백(왼쪽 제목 칸)을 쓰는 화면 */
export function PageShell({ children, step, wide = false }: { children: React.ReactNode; step?: string; wide?: boolean }) {
  return (
    <div className={cn("mx-auto flex min-h-dvh w-full flex-col px-5", wide ? "max-w-4xl md:px-8" : "max-w-md")}>
      <header className="flex items-center justify-between py-5">
        <Link href="/" className="font-serif text-lg text-foreground">
          다시, 우리
        </Link>
        {step && <span className="text-xs text-muted-foreground">{step}</span>}
      </header>
      <main className="flex flex-1 flex-col gap-5">{children}</main>
      <div className="mt-16"><SiteFooter /></div>
    </div>
  );
}
