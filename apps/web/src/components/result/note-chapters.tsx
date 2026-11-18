import Link from "next/link";
import { Lock } from "lucide-react";
import { PenUnderline } from "@/components/notes/pen";
import { buttonVariants } from "@/components/ui/button";
import type { Goal, PreviewT } from "@/lib/analysis/schema";
import type { ShownReview } from "@/lib/server/reviews";
import { ReviewQuotes } from "@/components/reviews/review-quotes";
import { PRICE_LABEL } from "@/lib/price";
import { cn } from "@/lib/utils";
import { PaywallSeen } from "./paywall-seen";
import { NoteStepper } from "./note-stepper";

/** 결제 전 노트를 한 장씩 넘겨 보여 줄지 (2026-11-18 도입, 숫자가 나쁘면 false로 되돌린다) */
const STEPPED = true;

/**
 * 노트의 앞 장들. 결제 전에는 1장을 통째로, 2장을 이야기가 바뀌는 문장에서 끊어 보여 주고 바로 아래에 '이어서 읽기'를 둔다.
 * 결제 후에는 같은 1·2장을 끝까지 보여 주고, 리포트가 이어 쓴 문장(continuation)을 붙인다.
 * 원칙: 1장은 그 자체로 값어치가 있게. 끊는 문장은 사실을 짚는 데서 멈추고, 불안이나 기대를 키우지 않는다.
 */

type Bubble = { text: string; sender: "나" | "상대" };

/** 목적별 마지막 장 (리포트의 계획 부분) */
const LAST_CHAPTER: Record<Goal | "default", string> = {
  reunite: "다시 다가간다면: 단계별 계획과 첫 메시지 초안",
  understand: "되풀이된 고리를 끊는 방법",
  move_on: "이 관계를 정리하고 나아가는 다음 걸음",
  default: "다음 걸음 계획과 첫 메시지 초안",
};

function chapterTwoTitle(p: PreviewT): string {
  if (!p.quote) return "그 말 아래에 있던 마음";
  const q = p.quote.text.length > 18 ? `${p.quote.text.slice(0, 18).trimEnd()}…` : p.quote.text;
  return `'${q}' 아래의 마음`;
}

function Quote({ q, small }: { q: Bubble; small?: boolean }) {
  const me = q.sender === "나";
  return (
    <div className={cn("flex flex-col gap-1", me ? "items-end" : "items-start")}>
      <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
        <span className={cn("size-1.5 rounded-full", me ? "bg-series-me" : "bg-series-partner")} aria-hidden />
        {me ? "내가 보낸 말" : "상대가 보낸 말"}
      </span>
      <p className={cn(
        "relative max-w-[85%] rounded-lg px-3 py-2 leading-6",
        small ? "text-[14px]" : "text-[15px]",
        me ? "rounded-tr-sm bg-bubble-me" : "rounded-tl-sm bg-bubble-partner",
      )}>
        {q.text}
        {!small && <PenUnderline />}
      </p>
    </div>
  );
}

function ChapterHead({ n, title, free }: { n: number; title: string; free?: boolean }) {
  return (
    <div className="flex flex-col gap-1">
      <span className="text-xs text-muted-foreground tabular-nums">{n}장{free ? " · 무료로 읽는 장" : ""}</span>
      <h3 className="font-serif text-[22px] leading-snug">{title}</h3>
    </div>
  );
}

export function NoteChapters({ id, token, preview: p, goal, locked, continuation, reviews = [] }: {
  id: string; token: string; preview: PreviewT; goal: Goal | null; locked: boolean; continuation?: string | null;
  reviews?: ShownReview[];
}) {
  if (!p.cycle) return null;
  const href = `/checkout/${id}?t=${encodeURIComponent(token)}`;
  const toc = [
    p.cycleName,
    chapterTwoTitle(p),
    ...p.hooks,
    LAST_CHAPTER[goal ?? "default"],
  ];

  const tocNav = (
    <>
      {/* 목차: 어디까지 읽게 되는지 먼저 보여 준다 */}
      <nav aria-label="이 노트의 차례" className="flex flex-col gap-3 rounded-2xl bg-card p-5 ring-1 ring-border">
        <span className="text-xs text-muted-foreground">두 사람의 대화로 쓴 노트 · 차례</span>
        <ol className="flex flex-col gap-2.5">
          {toc.map((t, i) => {
            const open = !locked || i < 2;
            // 1·2장은 그 장으로, 잠긴 장은 잠긴 장 목록(결제 안내)으로, 결제 뒤 3장부터는 상세 리포트로
            const target = i < 2 ? `#ch-${i + 1}` : locked ? "#ch-locked" : "#report";
            return (
              <li key={i}>
                <a href={target} className="grid grid-cols-[32px_1fr_16px] items-start gap-x-2 rounded-lg py-0.5 text-[15px] leading-6 transition-colors hover:text-primary">
                  <span className="font-serif tabular-nums text-muted-foreground">{i + 1}장</span>
                  <span className={cn("underline-offset-4 hover:underline", !open && "text-secondary-foreground")}>{t}</span>
                  {!open ? <Lock className="mt-1 size-3.5 text-muted-foreground" strokeWidth={1.5} aria-label="잠김" /> : <span />}
                </a>
              </li>
            );
          })}
        </ol>
      </nav>

    </>
  );
  const ch1 = (
    <>
      {/* 1장: 통째로 */}
      <article id="ch-1" data-toc={`1장 · ${p.cycleName}`} className="flex flex-col gap-5">
        <ChapterHead n={1} title={p.cycleName} free={locked} />
        <p className="text-[16px] leading-8">{p.cycle.intro}</p>
        <ol className="flex flex-col gap-5 border-l border-foreground/15 pl-4">
          {p.cycle.steps.map((st, i) => (
            <li key={i} className="relative flex flex-col gap-2">
              <span className={cn("absolute -left-[21px] top-2 size-2.5 rounded-full ring-2 ring-background",
                st.who === "나" ? "bg-series-me" : "bg-series-partner")} aria-hidden />
              <p className="text-[15px] leading-7">
                <span className="sr-only">{st.who === "나" ? "나: " : "상대: "}</span>
                {st.text}
              </p>
              {st.quote && <Quote q={st.quote} small />}
            </li>
          ))}
          <li className="font-hand text-[22px] leading-none text-primary">그리고 다시 처음으로</li>
        </ol>
        <p className="text-[16px] leading-8">{p.cycle.meaning}</p>
      </article>

    </>
  );
  const ch2 = (
    <>
      {/* 2장: 해석은 통째로, 끝 문장에서 끊김 */}
      <article id="ch-2" data-toc={`2장 · ${chapterTwoTitle(p)}`} className="paper relative flex flex-col gap-5 rounded-[4px] py-7 pl-[calc(var(--margin-x)+14px)] pr-5 sm:pr-6">
        <span className="tape" aria-hidden />
        <ChapterHead n={2} title={chapterTwoTitle(p)} free={false} />
        {p.quote && <Quote q={p.quote} />}
        {p.reading && <p className="text-[16px] leading-8">{p.reading}</p>}
        {locked ? (
          p.turnLead && (
            <p className="text-[16px] leading-8">
              {p.turnLead}
              <span className="text-muted-foreground"> …</span>
            </p>
          )
        ) : (
          <>
            {p.turn && <p className="text-[16px] leading-8">{p.turn}</p>}
            {continuation && <p className="text-[16px] leading-8">{continuation}</p>}
          </>
        )}

        {locked && (
          <div className="flex flex-col gap-2 pt-2">
            <Link href={href} className={buttonVariants({ size: "lg", className: "h-12 rounded-full text-base" })}>
              이어서 읽기 · {PRICE_LABEL}
            </Link>
            <span className="text-center text-sm text-muted-foreground">2장의 나머지와 3~{toc.length}장을 모두 읽을 수 있어요</span>
          </div>
        )}
      </article>

    </>
  );
  const lockedPart = (
    <>
          {/* 잠긴 장: 질문과 그 장에서 다시 읽을 대화의 날짜만 */}
          <ol id="ch-locked" data-toc={`3~${toc.length}장 · 이어서 읽기`} className="flex flex-col gap-4">
            {p.hooks.map((h, i) => {
              const dates = p.hookDates?.[i] ?? [];
              return (
                <li key={i} className="flex flex-col gap-1.5 rounded-xl bg-card p-4 ring-1 ring-border">
                  <span className="flex items-center gap-1.5 text-xs text-muted-foreground tabular-nums">
                    <Lock className="size-3.5" strokeWidth={1.5} aria-hidden />{i + 3}장
                  </span>
                  <p className="text-[15px] leading-7">{h}</p>
                  {dates.length > 0 && (
                    <span className="text-sm text-muted-foreground">이 장에서 다시 읽는 대화 · {dates.join(" · ")}</span>
                  )}
                </li>
              );
            })}
            <li className="flex flex-col gap-1.5 rounded-xl bg-card p-4 ring-1 ring-border">
              <span className="flex items-center gap-1.5 text-xs text-muted-foreground tabular-nums">
                <Lock className="size-3.5" strokeWidth={1.5} aria-hidden />{toc.length}장
              </span>
              <p className="text-[15px] leading-7">{LAST_CHAPTER[goal ?? "default"]}</p>
            </li>
          </ol>

          <p className="flex items-start gap-2 rounded-xl bg-muted/70 px-4 py-3 text-[15px] leading-7">
            <span className="font-hand text-[22px] leading-7 text-primary">+</span>
            <span>그 사람에게서 연락이 오면, 이 분석을 바탕으로 어떻게 답할지 봐 드려요. <b className="font-medium">답장 도우미 30일 동안 3번</b> 포함.</span>
          </p>

          <ReviewQuotes reviews={reviews} title="먼저 읽어 본 사람들" />

    </>
  );

  // 결제 전: 한 장씩 넘겨 읽기 (1장 → 2장 끊김 → 잠긴 장 + 결제). 되돌리려면 STEPPED = false
  if (locked && STEPPED) {
    return (
      <section id="paywall" className="flex scroll-mt-6 flex-col gap-10">
        <PaywallSeen id={id} token={token} />
        <NoteStepper
          nextLabels={[`다음 · 2장 ${chapterTwoTitle(p)}`, `남은 ${toc.length - 2}개 장 미리 보기`]}
          pages={[
            <>{tocNav}{ch1}</>,
            ch2,
            <>
              <p className="font-serif text-[22px] leading-snug">2장의 나머지와 3~{toc.length}장에서 이어져요</p>
              {lockedPart}
              <Link href={href} className={buttonVariants({ size: "lg", className: "h-12 rounded-full text-base" })}>
                이어서 읽기 · {PRICE_LABEL}
              </Link>
            </>,
          ]}
        />
      </section>
    );
  }

  return (
    <section id="paywall" className="flex scroll-mt-6 flex-col gap-10">
      {locked && <PaywallSeen id={id} token={token} />}
      {tocNav}
      {ch1}
      {ch2}
      {locked && lockedPart}
    </section>
  );
}
