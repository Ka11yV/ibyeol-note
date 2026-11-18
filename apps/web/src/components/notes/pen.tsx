/**
 * "상담 노트" 시그니처: 장미색 펜으로 그은 밑줄·동그라미·화살표와 명조 메모.
 * 근거 대화에 이유를 달 때, 랜딩 예시에서만 쓴다. 장식으로 아무 데나 붙이지 않는다.
 */
import { cn } from "@/lib/utils";

/** 손으로 그은 듯한 밑줄 — 부모가 relative여야 한다 */
export function PenUnderline({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 8" preserveAspectRatio="none" aria-hidden
      className={cn("pointer-events-none absolute -bottom-2 left-1 h-2 w-[calc(100%-8px)] overflow-visible", className)}>
      <path d="M2 5 C 22 2.5, 38 6.5, 60 4.2 S 98 3, 118 5.5" fill="none" stroke="var(--primary)"
        strokeWidth={2.2} strokeLinecap="round" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

/** 문장 중간에 긋는 손그림 밑줄. 두 줄로 넘어가도 줄마다 정확히 그려진다 (PenUnderline 은 말풍선처럼 한 덩어리 아래에만) */
export function PenMark({ children }: { children: React.ReactNode }) {
  return <span className="pen-mark">{children}</span>;
}

/** 메모를 대상 쪽으로 잇는 짧은 곡선 화살표. 기본은 왼쪽을 가리키고, flip이면 오른쪽 */
export function PenArrow({ flip, up, className }: { flip?: boolean; up?: boolean; className?: string }) {
  return (
    <svg viewBox="0 0 24 14" aria-hidden className={cn("h-3.5 w-6 shrink-0", flip && "-scale-x-100", up && (flip ? "-rotate-45" : "rotate-45"), className)}>
      <path d="M22 9 C 16 2, 9 2, 3 7 M3 7 L 8 6.2 M3 7 L 5.4 2.6" fill="none" stroke="var(--primary)"
        strokeWidth={1.4} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** 글자에 두른 동그라미 — 부모가 relative inline-block이어야 한다 */
export function PenCircle() {
  return (
    <svg viewBox="0 0 60 30" preserveAspectRatio="none" aria-hidden
      className="pointer-events-none absolute -inset-x-2 -inset-y-1.5 h-[calc(100%+12px)] w-[calc(100%+16px)] overflow-visible">
      <path d="M8 18 C 6 8, 24 3, 40 4 C 56 5, 60 16, 50 23 C 40 29, 14 28, 7 21 C 4 17, 9 10, 16 8"
        fill="none" stroke="var(--primary)" strokeWidth={1.8} strokeLinecap="round" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

/** 여백 메모: 장미색. 짧은 이름표(inline)는 손글씨, 문단(block)은 읽기 편하게 명조 */
export function PenNote({ children, flip, block, className }: {
  children: React.ReactNode; flip?: boolean; block?: boolean; className?: string;
}) {
  if (block) {
    return (
      <p className={cn("flex gap-1.5 font-serif text-[15px] leading-7 text-primary", flip && "max-w-[88%] self-end flex-row-reverse", className)}>
        <PenArrow up flip={flip} className="mt-1.5" />
        <span>{children}</span>
      </p>
    );
  }
  return (
    <span className={cn("flex items-center gap-1 font-hand text-[21px] leading-none text-primary", flip && "flex-row-reverse text-right", className)}>
      <PenArrow flip={flip} />
      <span>{children}</span>
    </span>
  );
}

/** 노트 한 칸: 위에 머리줄, 데스크톱에서는 왼쪽 여백에 번호·제목을 둔다. 번호는 CSS 카운터(.notes 안에서) */
export function NoteSection({ title, sub, children, id, numbered = true }: {
  title: string; sub?: string; children: React.ReactNode; id?: string; numbered?: boolean;
}) {
  return (
    <section id={id} data-toc={title} className="grid scroll-mt-6 gap-5 border-t border-border pt-8 md:grid-cols-[180px_1fr] md:gap-10">
      <header className="flex flex-col gap-2">
        <h2 className={cn(
          "font-serif text-[22px] leading-snug",
          numbered && "flex items-baseline gap-3 [counter-increment:note] before:font-serif before:text-lg before:tabular-nums before:text-muted-foreground before:content-[counter(note)] md:flex-col md:gap-1",
        )}>
          <span>{title}</span>
        </h2>
        {sub && <p className="text-sm leading-6 text-muted-foreground">{sub}</p>}
      </header>
      <div className="flex min-w-0 flex-col gap-5">{children}</div>
    </section>
  );
}
