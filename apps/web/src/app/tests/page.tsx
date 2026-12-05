import type { Metadata } from "next";
import Link from "next/link";
import { AppShell, SectionHead } from "@/components/app/app-shell";
import { TESTS } from "@/lib/tests/catalog";

export const metadata: Metadata = {
  title: "연애 심리 테스트 — 이별노트",
  description: "그 사람은 진짜 나를 좋아했을까? 나의 애착 유형은? 연애 심리학 연구로 만든 2분 테스트.",
  alternates: { canonical: "/tests" },
  openGraph: { type: "website", siteName: "이별노트", locale: "ko_KR", title: "연애 심리 테스트 — 이별노트", description: "연애 심리학 연구로 만든 2분 테스트", images: [{ url: "/og/test-did-they-love-me.png", width: 1200, height: 630 }] },
};

export default function TestsPage() {
  return (
    <AppShell tabs className="gap-8">
      <SectionHead as="h1" kicker="심리 테스트" title="연애, 심리학으로 2분 만에" sub="질문에 답하면 바로 결과가 나와요. 무료이고, 답은 어디에도 저장하지 않아요." />
      <ul className="grid gap-4 sm:grid-cols-2">
        {TESTS.map((t) => (
          <li key={t.slug}>
            <Link href={`/tests/${t.slug}`} className="group flex h-full flex-col overflow-hidden rounded-2xl bg-card ring-1 ring-border transition-shadow hover:shadow-[0_10px_30px_-18px_oklch(0.25_0.012_50/40%)]">
              {/* eslint-disable-next-line @next/next/no-img-element -- 정적 이미지 */}
              <img src={`/og/test-${t.slug}.png`} alt="" width={1200} height={630} className="aspect-[1200/630] w-full object-cover" />
              <div className="flex flex-1 flex-col gap-1 p-5">
                <span className="text-[13px] text-primary">{t.topic} · {t.minutes}분 · {t.questions.length}문항</span>
                <span className="text-[18px] font-semibold leading-snug">{t.title}</span>
                <span className="text-sm leading-6 text-muted-foreground">{t.sub}</span>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </AppShell>
  );
}
