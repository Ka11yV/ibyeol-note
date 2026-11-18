import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { after } from "next/server";
import { CheckoutClient } from "@/components/checkout/checkout-client";
import { ReviewQuotes } from "@/components/reviews/review-quotes";
import { getShownReviews } from "@/lib/server/reviews";
import { PageShell } from "@/components/page-shell";
import { buttonVariants } from "@/components/ui/button";
import { readGrobleProductId } from "@/lib/payments/groble";
import { resultPath } from "@/lib/recent-path";
import { getAnalysisView } from "@/lib/server/analyses";
import { trackFunnel } from "@/lib/server/funnel";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "상세 리포트 결제 — 이별노트",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

export default async function CheckoutPage({ params, searchParams }: {
  params: Promise<{ id: string }>; searchParams: Promise<{ t?: string }>;
}) {
  const [{ id }, { t }] = await Promise.all([params, searchParams]);
  const view = await getAnalysisView(id, t ?? null);
  if (!view || !t) notFound();
  if (view.isPaid) redirect(resultPath(id, t));

  // 설정이 비어 있으면 여기서 에러가 난다 (기본값으로 조용히 넘어가지 않는다)
  const productId = readGrobleProductId();

  if (view.status !== "ready") {
    return (
      <PageShell>
        <div className="flex flex-col items-center gap-4 pt-16 text-center">
          <h1 className="font-serif text-[28px] leading-snug">분석이 끝난 뒤에 결제할 수 있어요</h1>
          <Link href={resultPath(id, t)} className={buttonVariants({ size: "lg", className: "h-11 rounded-full px-6 text-[15px]" })}>결과로 돌아가기</Link>
        </div>
      </PageShell>
    );
  }

  after(() => trackFunnel(id, "checkout_viewed"));
  return (
    <PageShell>
      <CheckoutClient id={id} token={t} productId={productId} />
      <ReviewQuotes reviews={await getShownReviews("report")} title="먼저 읽어 본 사람들" max={2} className="mt-8" />
    </PageShell>
  );
}
