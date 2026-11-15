/**
 * 심리 노트(연애·이별 심리 글) 공통 조각. 글마다 같은 읽기 화면과 노트 디자인을 쓴다.
 * 원칙: 연구에 근거한 것만 사실로 쓰고, 재회를 약속하거나 확률을 말하지 않는다.
 */
import Link from "next/link";
import { SiteFooter } from "@/components/legal/site-footer";
import { postBySlug, relatedPosts } from "@/lib/guide";
import { SITE_URL } from "@/lib/site";
import { buttonVariants } from "@/components/ui/button";

export function ArticleShell({ kicker, title, slug, children }: { kicker: string; title: string; slug: string; children: React.ReactNode }) {
  const post = postBySlug(slug);
  const related = relatedPosts(slug);
  // 구글이 '글'로 알아보게 하는 정보 (구조화 데이터)
  const jsonLd = {
    "@context": "https://schema.org", "@type": "Article",
    headline: title, description: post?.summary, inLanguage: "ko",
    datePublished: post?.published, dateModified: post?.published,
    mainEntityOfPage: `${SITE_URL}/guide/${slug}`, image: `${SITE_URL}/og/guide-${slug}.png`,
    author: { "@type": "Organization", name: "이별노트" }, publisher: { "@type": "Organization", name: "이별노트" },
  };
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-2xl flex-col overflow-x-clip px-5 md:px-8">
      <header className="flex items-center justify-between py-5">
        <Link href="/" className="font-serif text-lg">이별노트</Link>
        <nav className="flex items-center gap-5 text-sm text-muted-foreground">
          <Link href="/guide" className="transition-colors hover:text-foreground">심리 노트</Link>
          <Link href="/analyze" className="transition-colors hover:text-foreground">내 대화 올리기</Link>
        </nav>
      </header>
      <main className="flex flex-col gap-6 pb-8">
        <div className="flex flex-col gap-3 pt-6">
          <span className="font-hand text-[22px] leading-none text-primary">{kicker}</span>
          <h1 className="font-serif text-[34px] leading-[1.28] md:text-[46px]">{title}</h1>
        </div>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
        {children}
        {related.length > 0 && (
          <section className="mt-10 flex flex-col gap-3 border-t border-border pt-8">
            <h2 className="font-serif text-[22px]">함께 읽으면 좋은 글</h2>
            <ul className="flex flex-col gap-2">
              {related.map((p) => (
                <li key={p.slug}>
                  <Link href={`/guide/${p.slug}`} className="flex flex-col gap-1 rounded-xl bg-card px-4 py-3 ring-1 ring-border transition-colors hover:bg-muted/60">
                    <span className="font-hand text-lg leading-none text-primary">{p.topic}</span>
                    <span className="font-serif text-[17px] leading-snug">{p.title}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}
        <p className="mt-6 rounded-xl bg-muted/70 p-5 text-[15px] leading-7">
          많이 힘들고 나쁜 생각이 들 때는 혼자 버티지 마세요. 자살예방상담전화 <b className="font-medium">109</b>,
          정신건강위기상담전화 <b className="font-medium">1577-0199</b>에서 24시간 이야기를 들어 줘요.
        </p>
      </main>
      <div className="mt-10"><SiteFooter /></div>
    </div>
  );
}

export function H2({ children }: { children: React.ReactNode }) {
  return <h2 className="pt-6 font-serif text-[26px] leading-snug md:text-[30px]">{children}</h2>;
}

export function P({ children }: { children: React.ReactNode }) {
  return <p className="text-[17px] leading-8 text-secondary-foreground">{children}</p>;
}

/** 핵심 문장: 장미색 펜 밑줄. 줄이 바뀌어도 따라가도록 글자 밑줄로 그린다 */
export function Marked({ children }: { children: React.ReactNode }) {
  return (
    <strong className="font-medium text-foreground underline decoration-primary/80 decoration-2 underline-offset-[7px] [text-decoration-skip-ink:none]">
      {children}
    </strong>
  );
}

/** 테이프 붙인 줄 노트 종이 — 글마다 한두 번만 */
export function Paper({ children, tilt, className = "" }: { children: React.ReactNode; tilt?: boolean; className?: string }) {
  return (
    <div className={`paper relative rounded-[4px] py-8 pl-[calc(var(--margin-x)+16px)] pr-6 ${tilt ? "md:-rotate-[0.8deg]" : ""} ${className}`}>
      <span className="tape" aria-hidden />
      {children}
    </div>
  );
}

/** 연구 근거 한 칸: 번호, 제목, 설명, 출처 */
export function Finding({ n, title, children, source }: { n: number; title: string; children: React.ReactNode; source: string }) {
  return (
    <li className="grid grid-cols-[28px_1fr] gap-x-3 gap-y-1">
      <span className="font-serif text-2xl leading-8 tabular-nums text-primary">{n}</span>
      <h3 className="font-serif text-xl leading-8">{title}</h3>
      <div className="col-start-2 flex flex-col gap-3 text-[17px] leading-8 text-secondary-foreground">{children}</div>
      <span className="col-start-2 text-xs text-muted-foreground">{source}</span>
    </li>
  );
}

/** 글 끝: 이별노트 분석으로 */
export function AnalyzeCta({ title, body }: { title: string; body: string }) {
  return (
    <section className="mt-10 flex flex-col gap-4 border-t border-border pt-8">
      <h2 className="font-serif text-[24px] leading-snug">{title}</h2>
      <p className="text-[16px] leading-7 text-secondary-foreground">{body}</p>
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
        <Link href="/analyze" className={buttonVariants({ size: "lg", className: "h-12 rounded-full px-7 text-base" })}>
          내 대화 올리기
        </Link>
        <Link href="/sample" className="text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline">
          리포트 예시 보기
        </Link>
      </div>
    </section>
  );
}

export function References({ items }: { items: string[] }) {
  return (
    <section className="mt-6 flex flex-col gap-3">
      <h2 className="text-sm font-medium text-muted-foreground">참고한 연구</h2>
      <ul className="flex flex-col gap-2 text-xs leading-5 text-muted-foreground">
        {items.map((r) => <li key={r}>{r}</li>)}
      </ul>
    </section>
  );
}
