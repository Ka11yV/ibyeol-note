/** 타로: 질문 고르기 → 카드 3장 고르기 */
import { TrackOnMount } from "@/components/track-on-mount";
import type { Metadata } from "next";
import { AppShell, SectionHead } from "@/components/app/app-shell";
import { TarotAsk } from "@/components/tarot/tarot-ask";
import { RecentTarotList } from "@/components/tarot/recent-tarot";

export const metadata: Metadata = {
  alternates: { canonical: "/tarot" },
  openGraph: { type: "website", siteName: "이별노트", locale: "ko_KR", title: "이별 타로 — 그 사람과 재회할 수 있을까요?", description: "나와 그 사람의 마음, 재회를 막는 것과 해결책, 우리의 미래를 카드 다섯 장으로 읽어요.", images: [{ url: "/og/tarot.png", width: 1200, height: 630 }] },
  title: "이별 타로 — 이별노트",
  description: "나와 그 사람의 마음, 재회를 막는 것과 해결책, 우리의 미래를 카드 다섯 장으로 읽어요. 풀이까지 무료예요.",
};

export default function TarotPage() {
  return (
    <AppShell tabs className="gap-10">
        <SectionHead as="h1" kicker="이별 타로" title="그 사람과 재회할 수 있을까요?" sub="상담에서 그림으로 속마음을 꺼내듯, 카드에 비친 그 사람의 마음을 연애 심리학(애착 이론)으로 읽어 드려요." />
        <TrackOnMount step="tarot_view" />
        <TarotAsk />
        <RecentTarotList />
        <p className="text-xs leading-5 text-muted-foreground">
          타로는 재미로 보는 콘텐츠예요. 두 사람 사이에 실제로 무슨 일이 있었는지는 대화에 더 정확하게 남아 있어요.
        </p>
    </AppShell>
  );
}
