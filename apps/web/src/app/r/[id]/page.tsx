import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Loader2 } from "lucide-react";
import { StatsView } from "@/components/analyze/stats-view";
import { NoteSection } from "@/components/notes/pen";
import { PageShell } from "@/components/page-shell";
import { DeleteButton } from "@/components/result/delete-button";
import { Disclaimer } from "@/components/result/disclaimer";
import { LinkSaver } from "@/components/result/link-saver";
import { Paywall } from "@/components/result/paywall";
import { RememberRecent } from "@/components/result/remember-recent";
import { ReportView } from "@/components/result/report-view";
import { SafetyBanner } from "@/components/result/safety-banner";
import { StatusPoller } from "@/components/result/status-poller";
import { SummaryView } from "@/components/result/summary-view";
import { buttonVariants } from "@/components/ui/button";
import { getAnalysisView } from "@/lib/server/analyses";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "분석 결과 — 다시, 우리",
  robots: { index: false, follow: false },
  referrer: "no-referrer",   // 토큰이 담긴 URL이 외부로 새지 않게
};

/** 데스크톱에서 노트 여백(180 + 간격 40)만큼 들여 본문 칸에 맞춘다 */
const COL = "md:pl-[220px]";

export default async function ResultPage({ params, searchParams }: {
  params: Promise<{ id: string }>; searchParams: Promise<{ t?: string }>;
}) {
  const [{ id }, { t }] = await Promise.all([params, searchParams]);
  const view = await getAnalysisView(id, t ?? null);
  if (!view || !t) notFound();

  return (
    <PageShell wide>
      <RememberRecent id={view.id} token={t} createdAt={view.createdAt} />
      {view.safetyFlag && <div className={COL}><SafetyBanner /></div>}

      {(view.status === "analyzing" || view.status === "pending") && (
        <div className="mx-auto flex w-full max-w-md flex-col items-center gap-4 pt-12 text-center" aria-live="polite">
          <Loader2 className="size-6 animate-spin text-muted-foreground" strokeWidth={1.5} aria-hidden />
          <h1 className="font-serif text-[28px] leading-snug">대화를 천천히 읽고 있어요</h1>
          <p className="text-sm text-muted-foreground">1~2분 정도 걸려요. 기다리는 동안 링크를 저장해 두세요.</p>
          <div className="w-full pt-4 text-left"><LinkSaver emphasis /></div>
          <StatusPoller id={view.id} token={t} />
        </div>
      )}

      {view.status === "failed" && (
        <div className="mx-auto flex w-full max-w-md flex-col items-center gap-4 pt-16 text-center">
          <h1 className="font-serif text-[28px] leading-snug">분석을 마치지 못했어요</h1>
          <p className="text-sm text-muted-foreground">잠시 후 다시 시도해 주세요. 올린 대화는 저장되지 않았어요.</p>
          <Link href="/analyze" className={buttonVariants({ size: "lg", className: "h-11 rounded-full px-6 text-[15px]" })}>다시 하기</Link>
        </div>
      )}

      {view.status === "ready" && view.summary && (
        <article className="flex flex-col gap-12 pt-2 [counter-reset:note]">
          <div className={`flex flex-col gap-12 ${COL}`}>
            <Disclaimer position="top" />
            <SummaryView summary={view.summary} dimensions={view.dimensions} />
            <LinkSaver emphasis={view.isPaid} />
          </div>

          {view.isPaid && view.report
            ? <ReportView report={view.report} />
            : <div className={COL}><Paywall id={view.id} token={t} teaser={view.summary.teaser} reuniteMode={view.reuniteMode} /></div>}

          {view.stats && (
            <NoteSection title="숫자로 본 두 사람" sub="AI 없이 대화 기록만으로 계산했어요.">
              <StatsView stats={view.stats} />
            </NoteSection>
          )}

          <div className={COL}><Disclaimer position="bottom" /></div>
        </article>
      )}

      {view.status !== "analyzing" && view.status !== "pending" && (
        <div className={COL}><DeleteButton id={view.id} token={t} expiresAt={view.expiresAt} /></div>
      )}
    </PageShell>
  );
}
