/** 심리 노트 목록: 연애·이별 심리 글 */
import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter } from "@/components/legal/site-footer";
import { GUIDE_POSTS } from "@/lib/guide";

export const metadata: Metadata = {
  title: "심리 노트 — 이별노트",
  description: "연애와 이별을 심리학 연구로 읽는 글. 애착, 갈등, 노컨택, 재회까지.",
};

export default function GuideIndex() {
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-2xl flex-col px-5 md:px-8">
      <header className="flex items-center justify-between py-5">
        <Link href="/" className="font-serif text-lg">이별노트</Link>
        <Link href="/analyze" className="text-sm text-muted-foreground transition-colors hover:text-foreground">내 대화 올리기</Link>
      </header>
      <main className="flex flex-col gap-8 pt-6">
        <div className="flex flex-col gap-3">
          <h1 className="font-serif text-[36px] leading-tight md:text-[46px]">심리 노트</h1>
          <p className="text-[17px] leading-8 text-secondary-foreground">연애와 이별을 심리학 연구로 읽어요.</p>
        </div>
        <ul className="flex flex-col divide-y divide-border border-y border-border">
          {GUIDE_POSTS.map((p) => (
            <li key={p.slug}>
              <Link href={`/guide/${p.slug}`} className="group flex flex-col gap-2 py-6">
                <span className="font-hand text-xl leading-none text-primary">{p.topic}</span>
                <span className="font-serif text-[22px] leading-snug group-hover:underline group-hover:underline-offset-4">{p.title}</span>
                <span className="text-[15px] leading-7 text-muted-foreground">{p.summary}</span>
              </Link>
            </li>
          ))}
        </ul>
      </main>
      <div className="mt-16"><SiteFooter /></div>
    </div>
  );
}
