/** 타로: 질문 고르기 → 카드 3장 고르기 */
import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter } from "@/components/legal/site-footer";
import { TarotAsk } from "@/components/tarot/tarot-ask";
import { RecentTarotList } from "@/components/tarot/recent-tarot";

export const metadata: Metadata = {
  alternates: { canonical: "/tarot" },
  openGraph: { type: "website", siteName: "이별노트", locale: "ko_KR", title: "이별 타로 — 카드 세 장에 물어볼까요", description: "그 사람의 마음, 우리 다시 이어질까. 지나온 흐름과 지금, 앞으로를 카드로 읽어요.", images: [{ url: "/og/tarot.png", width: 1200, height: 630 }] },
  title: "이별 타로 — 이별노트",
  description: "그 사람의 마음, 우리 다시 이어질까. 카드 세 장으로 지나온 흐름과 지금, 앞으로를 읽어요.",
};

export default function TarotPage() {
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-2xl flex-col overflow-x-clip px-5 md:px-8">
      <header className="flex items-center justify-between py-5">
        <Link href="/" className="font-serif text-lg">이별노트</Link>
        <Link href="/analyze" className="text-sm text-muted-foreground transition-colors hover:text-foreground">대화로 알아보기</Link>
      </header>
      <main className="flex flex-col gap-10 pb-8 pt-6">
        <div className="flex flex-col gap-3">
          <span className="font-hand text-[22px] leading-none text-primary">이별 타로</span>
          <h1 className="font-serif text-[34px] leading-[1.25] md:text-[44px]">카드 세 장에 물어볼까요</h1>
          <p className="text-[16px] leading-7 text-secondary-foreground">지나온 흐름, 지금, 앞으로. 카드와 기본 뜻은 무료로 볼 수 있어요.</p>
        </div>
        <TarotAsk />
        <RecentTarotList />
        <p className="text-xs leading-5 text-muted-foreground">
          타로는 재미로 보는 콘텐츠예요. 두 사람 사이에 실제로 무슨 일이 있었는지는 대화에 더 정확하게 남아 있어요.
        </p>
      </main>
      <div className="mt-10"><SiteFooter /></div>
    </div>
  );
}
