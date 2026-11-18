import type { Metadata } from "next";
import Link from "next/link";
import type { ChatStats } from "@reconnect/analyzer";
import { StatsView } from "@/components/analyze/stats-view";
import { NoteSection } from "@/components/notes/pen";
import { PageShell } from "@/components/page-shell";
import { Disclaimer } from "@/components/result/disclaimer";
import { ReportView } from "@/components/result/report-view";
import { PageToc } from "@/components/result/page-toc";
import { SummaryView } from "@/components/result/summary-view";
import { buttonVariants } from "@/components/ui/button";
import type { ReportT, StoredSummaryT } from "@/lib/analysis/schema";
import sample from "@/content/sample-report.json";

export const metadata: Metadata = {
  title: "예시 리포트 — 이별노트",
  description: "지어낸 연인의 카카오톡 대화로 만든 이별노트 상세 리포트 예시예요.",
  alternates: { canonical: "/sample" },
  openGraph: { type: "website", siteName: "이별노트", locale: "ko_KR", title: "이별노트 상세 리포트 예시", description: "지어낸 연인의 카카오톡 대화로 만든 상세 리포트 예시예요.", images: [{ url: "/og/sample.png", width: 1200, height: 630 }] },
};

/** 데스크톱에서 노트 여백(180 + 간격 40)만큼 들여 본문 칸에 맞춘다 (결과 화면과 같음) */
/** 본문 열 (컴퓨터에서는 왼쪽 목차 200px + 간격 48px 옆) — 바깥 요소를 본문과 줄 맞춤 */
const COL = "md:ml-[248px]";

/**
 * 예시 리포트. 지어낸 대화(scripts/sample-chat)를 실제 분석 파이프라인에 돌린 결과를 그대로 보여 준다 (pnpm build:sample).
 * 실제 사용자 대화가 아니라는 점을 맨 위에 분명히 적는다.
 */
export default function SamplePage() {
  const { summary: stored, report, stats } = sample as unknown as { summary: StoredSummaryT; report: ReportT; stats: ChatStats };
  const { dimensions, ...summary } = stored;

  return (
    <PageShell wide>
      <div className="md:grid md:grid-cols-[200px_minmax(0,1fr)] md:gap-12">
      <aside className="hidden md:block"><div className="sticky top-24"><PageToc variant="side" /></div></aside>
      <article className="flex min-w-0 flex-col gap-12 pt-2 [counter-reset:note]">
        <div className="md:hidden"><PageToc /></div>
        <div className={`flex flex-col gap-12 `}>
          <section className="flex flex-col gap-3 rounded-2xl bg-muted/70 p-5 sm:p-6">
            <span className="font-serif text-sm text-primary">예시 리포트</span>
            <h1 className="font-serif text-[26px] leading-snug">지어낸 두 사람의 대화로 만든 상세 리포트예요</h1>
            <p className="text-[15px] leading-7 text-secondary-foreground">
              실제 사람의 대화가 아니에요. 4개월 동안 가까워졌다 멀어진 가상의 연인 대화를, 실제 서비스와 똑같은 분석 과정에 넣어 만든 결과예요.
              &lsquo;다시 만나고 싶어요&rsquo;를 고른 경우로 분석했어요. 내 대화로 분석하면 이 자리에 우리 두 사람의 이야기가 적혀요.
            </p>
            <Link href="/analyze" className={buttonVariants({ size: "lg", className: "mt-2 h-12 w-fit rounded-full px-7 text-base" })}>
              내 대화로 시작하기
            </Link>
          </section>
          <Disclaimer position="top" />
          <SummaryView summary={summary} dimensions={dimensions ?? null} />
        </div>

        <ReportView report={report} />

        <NoteSection title="숫자로 본 두 사람" sub="AI 없이 대화 기록만으로 계산했어요.">
          <StatsView stats={stats} />
        </NoteSection>

        <div className={`flex flex-col gap-6 `}>
          <Disclaimer position="bottom" />
          <div className="flex flex-col items-start gap-3 rounded-2xl bg-muted/70 p-6">
            <p className="font-serif text-2xl leading-snug">내 대화로도 이렇게 적어 볼까요</p>
            <p className="text-[15px] leading-6 text-muted-foreground">요약은 무료로 먼저 보고, 상세 리포트는 원할 때 열면 돼요.</p>
            <Link href="/analyze" className={buttonVariants({ size: "lg", className: "h-12 rounded-full px-7 text-base" })}>
              내 대화로 시작하기
            </Link>
          </div>
        </div>
      </article>
      </div>
    </PageShell>
  );
}
