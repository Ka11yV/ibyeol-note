/**
 * 정책 문서 공용 틀. 로그인 없이 누구나 열 수 있어야 한다.
 * 문서 톤은 상담 노트 디자인을 따르되, 장식 없이 읽기 쉽게: 명조 제목 + 15px 본문.
 */
import { cn } from "@/lib/utils";
import { POLICY_EFFECTIVE_DATE } from "@/lib/operator";
import { AppShell } from "@/components/app/app-shell";

export function LegalPage({ title, intro, children }: { title: string; intro?: React.ReactNode; children: React.ReactNode }) {
  return (
    <AppShell className="gap-10 pb-16">
        <div className="flex flex-col gap-3">
          <h1 className="font-serif text-[28px] leading-snug">{title}</h1>
          <p className="text-sm text-muted-foreground">시행일 {POLICY_EFFECTIVE_DATE}</p>
          {intro && <div className="text-[15px] leading-7 text-secondary-foreground">{intro}</div>}
        </div>
        <div className="legal flex flex-col gap-10">{children}</div>
    </AppShell>
  );
}

export function Clause({ n, title, children, id }: { n?: number; title: string; children: React.ReactNode; id?: string }) {
  return (
    <section id={id} className="flex scroll-mt-6 flex-col gap-3 border-t border-border pt-6">
      <h2 className="flex items-baseline gap-3 font-serif text-xl leading-snug">
        {n !== undefined && <span className="tabular-nums text-muted-foreground">{n}</span>}
        <span>{title}</span>
      </h2>
      <div className="flex flex-col gap-3 text-[15px] leading-7 text-secondary-foreground">{children}</div>
    </section>
  );
}

export function List({ items, ordered }: { items: React.ReactNode[]; ordered?: boolean }) {
  const Tag = ordered ? "ol" : "ul";
  return (
    <Tag className="flex flex-col gap-2">
      {items.map((t, i) => (
        <li key={i} className="flex gap-2.5">
          {ordered
            ? <span className="w-4 shrink-0 text-right tabular-nums text-muted-foreground">{i + 1}.</span>
            : <span className="mt-3 size-1 shrink-0 rounded-full bg-foreground/40" aria-hidden />}
          <span>{t}</span>
        </li>
      ))}
    </Tag>
  );
}

/** 표 — 휴대폰에서는 가로로 밀어 볼 수 있게 (페이지 전체가 밀리지 않도록 표만) */
export function Table({ head, rows, className }: { head: string[]; rows: React.ReactNode[][]; className?: string }) {
  return (
    <div className={cn("-mx-5 overflow-x-auto px-5 md:mx-0 md:px-0", className)}>
      <table className="w-full min-w-[560px] border-collapse text-sm leading-6">
        <thead>
          <tr className="border-b border-border text-left text-xs text-muted-foreground">
            {head.map((h) => <th key={h} className="py-2 pr-3 font-normal">{h}</th>)}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} className="border-b border-border align-top last:border-0">
              {r.map((c, j) => <td key={j} className="py-3 pr-3">{c}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export const A = ({ href, children }: { href: string; children: React.ReactNode }) => (
  <a href={href} className="text-foreground underline underline-offset-4" {...(href.startsWith("http") ? { target: "_blank", rel: "noreferrer" } : {})}>
    {children}
  </a>
);
