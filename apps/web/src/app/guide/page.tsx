/** 심리 노트 목록: 연애·이별 심리 글 */
import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter } from "@/components/legal/site-footer";
import { GuideSearch } from "@/components/guide/guide-search";

export const metadata: Metadata = {
  alternates: { canonical: "/guide" },
  openGraph: { type: "website", siteName: "이별노트", locale: "ko_KR", title: "심리 노트 — 연애와 이별을 심리학으로 읽어요", description: "회피형·불안형 애착, 노컨택, 재회, 차단까지. 연구를 바탕으로 쓴 연애·이별 심리 글.", images: [{ url: "/og/guide.png", width: 1200, height: 630 }] },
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
          <p className="text-[17px] leading-8 text-secondary-foreground">연애와 이별을 심리학 연구로 읽어요. 궁금한 걸 검색해 보세요.</p>
        </div>
        <GuideSearch />
      </main>
      <div className="mt-16"><SiteFooter /></div>
    </div>
  );
}
