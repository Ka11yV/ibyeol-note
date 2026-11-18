import type { Metadata } from "next";
import { ReadDepth, TrackOnMount } from "@/components/track-on-mount";
import { PageToc } from "@/components/result/page-toc";
import Link from "next/link";
import { notFound } from "next/navigation";
import { after } from "next/server";
import { StatsView } from "@/components/analyze/stats-view";
import { NoteSection } from "@/components/notes/pen";
import { PageShell } from "@/components/page-shell";
import { DeleteButton } from "@/components/result/delete-button";
import { Disclaimer } from "@/components/result/disclaimer";
import { LinkSaver } from "@/components/result/link-saver";
import { NoteChapters } from "@/components/result/note-chapters";
import { Paywall } from "@/components/result/paywall";
import { ReadingMessages } from "@/components/result/reading-messages";
import { RememberRecent } from "@/components/result/remember-recent";
import { PendingPayloadCleanup, ReportStarter } from "@/components/result/report-starter";
import { ReportView } from "@/components/result/report-view";
import { SafetyBanner } from "@/components/result/safety-banner";
import { StatusPoller } from "@/components/result/status-poller";
import { SummaryView } from "@/components/result/summary-view";
import { buttonVariants } from "@/components/ui/button";
import { getAnalysisView } from "@/lib/server/analyses";
import { getShownReviews } from "@/lib/server/reviews";
import { trackFunnel } from "@/lib/server/funnel";
import { PRICE_LABEL } from "@/lib/price";
import { StickyCta } from "@/components/result/sticky-cta";
import { ReplyHelper } from "@/components/result/reply-helper";
import { ReviewPrompt } from "@/components/review-prompt";
import { couponOffer } from "@/lib/server/review-coupon";
import { getReplyAllowance } from "@/lib/server/reply";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "분석 결과 — 이별노트",
  robots: { index: false, follow: false },
  referrer: "no-referrer",   // 토큰이 담긴 URL이 외부로 새지 않게
};

/** 데스크톱에서 노트 여백(180 + 간격 40)만큼 들여 본문 칸에 맞춘다 */
/** 본문 열 (컴퓨터에서는 왼쪽 목차 200px + 간격 48px 옆) — 바깥 요소를 본문과 줄 맞춤 */
const COL = "md:ml-[248px]";

export default async function ResultPage({ params, searchParams }: {
  params: Promise<{ id: string }>; searchParams: Promise<{ t?: string; again?: string }>;
}) {
  const [{ id }, { t, again }] = await Promise.all([params, searchParams]);
  const view = await getAnalysisView(id, t ?? null);
  if (!view || !t) notFound();

  // 결제 전환 측정 (응답 뒤에 기록, 내용 없음)
  if (view.status === "ready" && view.reportState === "locked") after(() => trackFunnel(view.id, "summary_viewed"));
  if (view.reportState === "ready") after(() => trackFunnel(view.id, "report_viewed"));
  // 답장 도우미 남은 횟수 (표가 없거나 실패하면 도우미만 숨긴다)
  const replyAllowance = view.reportState === "ready"
    ? await getReplyAllowance(view.id, t).catch((e) => { console.error("[reply] allowance failed", { name: (e as Error)?.name }); return null; })
    : null;

  return (
    <PageShell wide>
      <RememberRecent id={view.id} token={t} createdAt={view.createdAt} />
      {view.safetyFlag && <div className={COL}><SafetyBanner /></div>}
      {again && (
        <div className={COL}>
          <p role="status" className="rounded-xl bg-muted/70 px-4 py-3 text-[15px] leading-7">
            이 대화는 이전에 분석한 적이 있어서 그 결과를 열었어요. 새 링크가 만들어져서, 예전에 저장한 링크는 더 이상 열리지 않아요.
          </p>
        </div>
      )}

      {(view.status === "analyzing" || view.status === "pending") && (
        <div className="mx-auto flex w-full max-w-md flex-col items-center gap-2 pt-12 text-center">
          <h1 className="sr-only">대화를 읽고 있어요</h1>
          <ReadingMessages phase="summary" />
          <div className="w-full pt-4 text-left"><LinkSaver emphasis /></div>
          <StatusPoller id={view.id} token={t} status={view.status} reportState={view.reportState} />
        </div>
      )}

      {view.status === "failed" && (
        <div className="mx-auto flex w-full max-w-md flex-col items-center gap-4 pt-16 text-center">
          <TrackOnMount step="analysis_failed" />
          <h1 className="font-serif text-[28px] leading-snug">분석을 마치지 못했어요</h1>
          <p className="text-sm text-muted-foreground">잠시 후 다시 시도해 주세요. 올린 대화는 저장되지 않았고, 결제된 것도 없어요.</p>
          <Link href="/analyze" className={buttonVariants({ size: "lg", className: "h-11 rounded-full px-6 text-[15px]" })}>다시 하기</Link>
        </div>
      )}

      {view.status === "ready" && view.summary && (
        <div className="md:grid md:grid-cols-[200px_minmax(0,1fr)] md:gap-12">
        <aside className="hidden md:block"><div className="sticky top-24"><PageToc variant="side" /></div></aside>
        <article className="flex min-w-0 flex-col gap-12 pt-2 [counter-reset:note]">
          <div className="md:hidden"><PageToc /></div>
          {/* 결제 직후: 상세 분석 진행을 맨 위에 */}
          {view.reportState === "running" && (
            <div>
              <section className="rounded-2xl bg-muted/70 px-5 py-6">
                <h2 className="sr-only">상세 분석 중</h2>
                <ReadingMessages phase="report" />
              </section>
              <StatusPoller id={view.id} token={t} status={view.status} reportState={view.reportState} />
            </div>
          )}
          {(view.reportState === "waiting" || view.reportState === "failed") && (
            <div>
              <ReportStarter id={view.id} token={t} state={view.reportState} />
            </div>
          )}
          {view.reportState === "ready" && <PendingPayloadCleanup id={view.id} />}

          <div id="free-part" className={`flex flex-col gap-12 `}>
            {view.reportState === "locked" && <ReadDepth />}
            <Disclaimer position="top" />
            <SummaryView summary={view.summary} dimensions={view.dimensions} />
            {/* 결제 안내는 핵심 발견 바로 다음 */}
            {view.reportState === "locked" && (view.preview?.cycle
              ? <NoteChapters id={view.id} token={t} preview={view.preview} goal={view.goal} locked reviews={await getShownReviews("report")} />
              : <Paywall id={view.id} token={t} teaser={view.summary.teaser} goal={view.goal} preview={view.preview} />)}
            {/* 결제 후: 결제 전에 읽던 1·2장을 끝까지, 리포트가 이어 쓴 문장과 함께 */}
            {view.reportState !== "locked" && view.preview?.cycle && (
              <NoteChapters id={view.id} token={t} preview={view.preview} goal={view.goal} locked={false}
                continuation={view.report?.continuation ?? null} />
            )}
            <LinkSaver emphasis={view.isPaid} />
          </div>

          {view.report && <ReportView report={view.report} />}
          {view.report && replyAllowance && (
            <div><ReplyHelper id={view.id} token={t} initial={replyAllowance} /></div>
          )}
          {view.report && view.isPaid && <div><ReviewPrompt kind="report" id={view.id} token={t} couponUntil={couponOffer()?.untilLabel ?? null} /></div>}
          {/* 휴대폰: 결제 안내를 지나 내려가면 아래에 버튼 고정. 위기 신호가 있는 대화에서는 결제를 재촉하지 않는다 */}
          {view.reportState === "locked" && !view.safetyFlag && (
            <StickyCta href={`/checkout/${view.id}?t=${encodeURIComponent(t)}`} label={`${PRICE_LABEL} · 이어서 읽기`} />
          )}

          {view.stats && (
            <NoteSection title="숫자로 본 두 사람" sub="AI 없이 대화 기록만으로 계산했어요.">
              <StatsView stats={view.stats} />
            </NoteSection>
          )}

          <div><Disclaimer position="bottom" /></div>
        </article>
        </div>
      )}

      {view.status !== "analyzing" && view.status !== "pending" && (
        <div className={COL}><DeleteButton id={view.id} token={t} expiresAt={view.expiresAt} /></div>
      )}
    </PageShell>
  );
}
