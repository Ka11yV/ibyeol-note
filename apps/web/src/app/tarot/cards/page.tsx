/** 메이저 아르카나 22장 미리보기 (아직 공개 메뉴에 연결하지 않음) */
import type { Metadata } from "next";
import { AppShell } from "@/components/app/app-shell";
import { TarotBack, TarotCard } from "@/components/tarot/tarot-card";
import { MAJOR_CARDS } from "@/lib/tarot/cards";

export const metadata: Metadata = {
  title: "타로 카드 — 이별노트",
  robots: { index: false, follow: false },
};

export default function TarotCardsPage() {
  return (
    <AppShell wide className="gap-8">
        <div className="flex flex-col gap-2">
          <span className="font-hand text-[22px] leading-none text-primary">미리보기</span>
          <h1 className="font-serif text-[34px] leading-tight ">메이저 아르카나 22장</h1>
          <p className="text-[15px] leading-7 text-muted-foreground">재미로 보는 콘텐츠예요. 카드 그림은 파멜라 콜먼 스미스의 1909년 원본(퍼블릭 도메인)에 이별노트가 색을 새로 다듬었어요.</p>
        </div>
        <ul className="grid grid-cols-2 gap-x-5 gap-y-8 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
          <li className="flex flex-col gap-2">
            <TarotBack />
            <span className="text-center text-sm text-muted-foreground">뒷면</span>
          </li>
          {MAJOR_CARDS.map((c) => (
            <li key={c.n} className="flex flex-col gap-2">
              <TarotCard n={c.n} eager={c.n < 6} />
              <span className="text-center text-sm text-muted-foreground">{c.keywords.join(" · ")}</span>
            </li>
          ))}
          <li className="flex flex-col gap-2">
            <TarotCard n={16} reversed />
            <span className="text-center text-sm text-muted-foreground">역방향 예시 (탑)</span>
          </li>
        </ul>
    </AppShell>
  );
}
