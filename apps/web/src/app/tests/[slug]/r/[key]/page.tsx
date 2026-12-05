import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AppShell } from "@/components/app/app-shell";
import { ShareBar } from "@/components/tests/share-bar";
import { TrackedLink } from "@/components/tracked-link";
import { buttonVariants } from "@/components/ui/button";
import { SITE_URL } from "@/lib/site";
import { decodeScores, resultOf, TESTS, testBySlug } from "@/lib/tests/catalog";
import { MASCOT_ALT, mascotSrc, resultPose } from "@/lib/tests/mascot";

export const dynamicParams = false;
export const generateStaticParams = () => TESTS.flatMap((t) => t.results.map((r) => ({ slug: t.slug, key: r.key })));

type P = { params: Promise<{ slug: string; key: string }>; searchParams: Promise<{ s?: string }> };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { slug, key } = await params;
  const t = testBySlug(slug), r = t && resultOf(t, key);
  if (!t || !r) return {};
  return {
    title: `${r.label} — ${t.title}`, description: r.headline,
    alternates: { canonical: `/tests/${t.slug}/r/${r.key}` },
    openGraph: { type: "website", siteName: "이별노트", locale: "ko_KR", title: `${r.label} · ${t.title}`, description: r.headline, images: [{ url: `/og/test-${t.slug}-${r.key}.png`, width: 1200, height: 630 }] },
  };
}

export default async function TestResultPage({ params, searchParams }: P) {
  const [{ slug, key }, { s }] = await Promise.all([params, searchParams]);
  const t = testBySlug(slug), r = t && resultOf(t, key);
  if (!t || !r) notFound();
  const scores = decodeScores(t, s);
  const others = TESTS.filter((x) => x.slug !== t.slug);
  const url = `${SITE_URL}/tests/${t.slug}/r/${r.key}`;
  const pose = resultPose(t.slug, r.key);

  return (
    <AppShell className="gap-8">
      <div className="flex flex-col gap-2 pt-2">
        <div className="flex items-end justify-between gap-3">
          <div className="flex min-w-0 flex-col gap-2">
            <span className="text-sm text-muted-foreground">{t.title}</span>
            <span className="font-hand text-[24px] leading-none text-primary">결과</span>
            <h1 className="font-serif text-[30px] leading-snug">{r.label}</h1>
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element -- 작은 정적 그림 */}
          <img src={mascotSrc(pose)} alt={MASCOT_ALT[pose]} width={240} height={240} className="w-[104px] shrink-0 object-contain md:w-[128px]" />
        </div>
        <p className="text-[17px] leading-8">{r.headline}</p>
      </div>

      {scores && (
        <section className="flex flex-col gap-3 rounded-2xl bg-card p-5 ring-1 ring-border" aria-label="내 점수">
          {t.dims.map((d) => (
            <div key={d.key} className="flex flex-col gap-1">
              <div className="flex justify-between text-sm"><span>{d.label}</span><span className="tabular-nums text-muted-foreground">{scores[d.key]} / {d.max}</span></div>
              <div className="h-2 overflow-hidden rounded-full bg-muted"><div className="h-full rounded-full bg-primary" style={{ width: `${(scores[d.key] / d.max) * 100}%` }} /></div>
            </div>
          ))}
        </section>
      )}

      <section className="flex flex-col gap-4">
        {r.body.map((p) => <p key={p} className="text-[16px] leading-8 text-secondary-foreground">{p}</p>)}
      </section>

      <div className="grid gap-4 sm:grid-cols-2">
        <section className="flex flex-col gap-2 rounded-2xl bg-card p-5 ring-1 ring-border">
          <h2 className="font-serif text-lg">이런 모습이 많았어요</h2>
          <ul className="flex list-disc flex-col gap-1.5 pl-5 text-[15px] leading-7">{r.signs.map((x) => <li key={x}>{x}</li>)}</ul>
        </section>
        <section className="flex flex-col gap-2 rounded-2xl bg-card p-5 ring-1 ring-border">
          <h2 className="font-serif text-lg">지금 해 볼 수 있는 것</h2>
          <ul className="flex list-disc flex-col gap-1.5 pl-5 text-[15px] leading-7">{r.todo.map((x) => <li key={x}>{x}</li>)}</ul>
        </section>
      </div>

      <section className="flex flex-col gap-3">
        <h2 className="text-sm font-medium text-muted-foreground">결과 공유하기</h2>
        <ShareBar url={url} text={`${r.share} · ${t.title}`} image={`/share/test-${t.slug}-${r.key}.png`} fileName={`이별노트-${r.label}.png`} />
      </section>

      <section className="-mx-5 flex flex-col gap-4 border-y-8 border-band px-5 py-8">
        <h2 className="font-serif text-[22px] leading-snug">기억 말고, 실제 대화에서는 어땠을까요</h2>
        <p className="text-[16px] leading-7 text-secondary-foreground">{t.bridge} 1장은 무료로 끝까지 읽을 수 있고, 대화는 이 기기 안에서 읽고 서버에 저장하지 않아요.</p>
        <TrackedLink href="/analyze" step="test_to_analyze" detail={t.slug.replace(/-/g, "_")} className={buttonVariants({ size: "lg", className: "h-12 w-full rounded-xl text-base" })}>내 대화로 확인하기</TrackedLink>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="font-serif text-[20px]">다른 테스트</h2>
        <ul className="flex flex-col gap-2">
          {others.map((o) => (
            <li key={o.slug}>
              <Link href={`/tests/${o.slug}`} className="flex flex-col gap-0.5 rounded-xl bg-card px-4 py-3 ring-1 ring-border hover:bg-muted/60">
                <span className="text-[13px] text-primary">{o.topic}</span><span className="text-[16px] font-medium">{o.title}</span>
              </Link>
            </li>
          ))}
        </ul>
        <Link href={`/tests/${t.slug}`} className="py-1 text-center text-sm text-muted-foreground underline-offset-4 hover:underline">다시 해 보기</Link>
      </section>

      <p className="text-xs leading-5 text-muted-foreground">{t.basis}</p>
    </AppShell>
  );
}
