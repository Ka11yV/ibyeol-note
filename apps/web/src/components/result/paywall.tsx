import Link from "next/link";
import { Lock } from "lucide-react";
import { PenUnderline } from "@/components/notes/pen";
import { buttonVariants } from "@/components/ui/button";
import type { Goal, PreviewT } from "@/lib/analysis/schema";
import { PRICE_LABEL } from "@/lib/price";
import { cn } from "@/lib/utils";
import { PaywallSeen } from "./paywall-seen";

/** 사용자가 고른 목적에 맞춘 제목과 잠긴 항목 */
const BY_GOAL: Record<Goal | "default", { title: string; locked: string[] }> = {
  reunite: {
    title: "다시 연락해도 될지, 언제 어떤 말로 시작할지",
    locked: ["지금 연락해도 될까", "다시 다가가는 단계별 계획", "상대 성향에 맞춘 첫 메시지 초안"],
  },
  understand: {
    title: "왜 자꾸 같은 자리에서 엇갈렸는지",
    locked: ["두 사람의 애착 신호와 근거가 된 대화", "멀어진 이유에 대한 가설", "되풀이된 고리를 끊는 방법"],
  },
  move_on: {
    title: "이 관계를 어떻게 정리하고 나아갈지",
    locked: ["멀어진 이유에 대한 가설", "나를 위해 돌아볼 점", "다음 걸음 계획"],
  },
  default: {
    title: "두 사람의 대화가 어디서 엇갈렸는지",
    locked: ["두 사람의 애착 신호와 근거가 된 대화", "멀어진 이유에 대한 가설", "다음 걸음 계획과 첫 메시지 초안"],
  },
};

/** 잠긴 글자 자리 — 가짜 문장을 흐리게 깔지 않고, 막대로만 보여 준다 */
function Bars({ widths }: { widths: string[] }) {
  return (
    <span className="flex flex-col gap-1.5" aria-hidden>
      {widths.map((w, i) => <span key={i} className="h-2.5 rounded-full bg-foreground/10" style={{ width: w }} />)}
    </span>
  );
}

/**
 * 결제 안내. 이 사람의 대화에서 찾은 것(되풀이된 고리 이름, 실제 말풍선, 맞춤 질문)을 먼저 보여 주고,
 * 해석·답은 잠가 둔다. 불안을 키우거나 재회를 약속하는 문구는 쓰지 않는다.
 */
export function Paywall({ id, token, teaser, goal, preview }: {
  id: string; token: string; teaser: string; goal: Goal | null; preview: PreviewT | null;
}) {
  const copy = BY_GOAL[goal ?? "default"];
  const href = `/checkout/${id}?t=${encodeURIComponent(token)}`;

  return (
    <section id="paywall" className="flex scroll-mt-6 flex-col gap-6 rounded-2xl bg-card p-5 ring-1 ring-border sm:p-6">
      <PaywallSeen id={id} token={token} />
      <div className="flex flex-col gap-2">
        <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <Lock className="size-3.5" strokeWidth={1.5} aria-hidden />상세 리포트
        </span>
        <h2 className="font-serif text-[24px] leading-snug">{copy.title}</h2>
        {!preview?.readingLead && <p className="text-[15px] leading-7 text-secondary-foreground">{teaser}</p>}
      </div>

      {preview && (
        <div className="paper relative mt-3 flex flex-col gap-5 rounded-[4px] py-7 pl-[calc(var(--margin-x)+14px)] pr-5 sm:pr-6">
          <span className="tape" aria-hidden />
          <div className="flex flex-col gap-1">
            <span className="text-xs text-muted-foreground">두 사람이 되풀이한 고리</span>
            <p className="font-serif text-xl text-primary">{preview.cycleName}</p>
          </div>

          {preview.quote && (
            <div className={cn("flex flex-col gap-2", preview.quote.sender === "나" ? "items-end" : "items-start")}>
              <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <span className={cn("size-1.5 rounded-full", preview.quote.sender === "나" ? "bg-series-me" : "bg-series-partner")} aria-hidden />
                {preview.quote.sender === "상대" ? "상대가 보낸 말" : "내가 보낸 말"} · 실제 대화에서
              </span>
              <p className={cn(
                "relative max-w-[85%] rounded-lg px-3 py-2 text-[15px] leading-6",
                preview.quote.sender === "나" ? "rounded-tr-sm bg-bubble-me" : "rounded-tl-sm bg-bubble-partner",
              )}>
                {preview.quote.text}
                <PenUnderline />
              </p>
            </div>
          )}

          {preview.quote && (
            <div className="flex flex-col gap-2">
              <span className="font-hand text-[23px] leading-none text-primary">
                {preview.quote.sender === "상대" ? "이 말 아래에 있었을 상대의 마음" : "이 말에 담긴 마음"}
              </span>
              {preview.readingLead ? (
                <p className="relative text-[15px] leading-7">
                  {preview.readingLead}
                  {/* 문장이 끊긴 자리: 실제 글은 서버에서 잘라 보내지 않았다 */}
                  <span className="text-muted-foreground"> …</span>
                </p>
              ) : (
                <Bars widths={["100%", "72%"]} />
              )}
              <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <Lock className="size-3.5" strokeWidth={1.5} aria-hidden />
                이어지는 해석과 근거가 된 다른 대화는 상세 리포트에 있어요
              </span>
            </div>
          )}

          {preview.hooks.length > 0 && (
            <div className="flex flex-col gap-3 border-t border-foreground/10 pt-4">
              <span className="text-xs text-muted-foreground">상세 리포트가 답하는 질문</span>
              <ol className="flex flex-col gap-3">
                {preview.hooks.map((h, i) => (
                  <li key={i} className="flex gap-3 text-[15px] leading-7">
                    <span className="w-4 shrink-0 font-serif tabular-nums text-muted-foreground">{i + 1}</span>
                    <span>{h}</span>
                  </li>
                ))}
              </ol>
            </div>
          )}
        </div>
      )}

      <ul className="flex flex-col divide-y divide-border">
        {copy.locked.map((t) => (
          <li key={t} className="flex items-center justify-between gap-4 py-3 text-[15px]">
            <span>{t}</span>
            <span className="w-20 shrink-0"><Bars widths={["100%"]} /></span>
          </li>
        ))}
      </ul>

      <p className="flex items-start gap-2 rounded-xl bg-muted/70 px-4 py-3 text-[15px] leading-7">
        <span className="font-hand text-[22px] leading-7 text-primary">+</span>
        <span>그 사람에게서 연락이 오면, 이 분석을 바탕으로 어떻게 답할지 봐 드려요. <b className="font-medium">답장 도우미 30일 동안 3번</b> 포함.</span>
      </p>

      <div className="flex flex-col gap-2">
        <Link href={href} className={buttonVariants({ size: "lg", className: "h-12 rounded-full text-base" })}>
          {PRICE_LABEL} · 이어서 읽기
        </Link>
        <Link href="/sample" target="_blank" className="py-1 text-center text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline">
          상세 리포트 예시 먼저 보기
        </Link>
        <p className="text-center text-sm leading-6 text-muted-foreground">
          결제가 확인되면 바로 분석을 시작해 1~2분이면 완성돼요. 분석이 실패하면 전액 환불돼요.
          <br />
          분석에 쓸 가린 대화는 결제할 때까지 이 기기에만 24시간 보관돼요.
        </p>
      </div>
    </section>
  );
}
