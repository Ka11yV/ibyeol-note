import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AppShell } from "@/components/app/app-shell";
import { TestRunner } from "@/components/tests/test-runner";
import { TESTS, testBySlug } from "@/lib/tests/catalog";

export const dynamicParams = false;
export const generateStaticParams = () => TESTS.map((t) => ({ slug: t.slug }));

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const t = testBySlug((await params).slug);
  if (!t) return {};
  return {
    title: `${t.title} — 이별노트 심리 테스트`, description: `${t.sub}. ${t.questions.length}문항, ${t.minutes}분.`,
    alternates: { canonical: `/tests/${t.slug}` },
    openGraph: { type: "website", siteName: "이별노트", locale: "ko_KR", title: t.title, description: t.sub, images: [{ url: `/og/test-${t.slug}.png`, width: 1200, height: 630 }] },
  };
}

export default async function TestPage({ params }: { params: Promise<{ slug: string }> }) {
  const t = testBySlug((await params).slug);
  if (!t) notFound();
  return (
    <AppShell className="gap-6">
      <div className="flex flex-col gap-1.5 pt-2">
        <span className="font-hand text-[21px] leading-none text-primary">심리 테스트 · {t.topic}</span>
        <h1 className="font-serif text-[26px] leading-snug">{t.title}</h1>
        <p className="text-[15px] text-muted-foreground">{t.sub}</p>
      </div>
      <TestRunner slug={t.slug} />
    </AppShell>
  );
}
