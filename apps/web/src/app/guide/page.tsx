/** 심리 노트 목록: 연애·이별 심리 글 */
import type { Metadata } from "next";
import { AppShell, SectionHead } from "@/components/app/app-shell";
import { GuideSearch } from "@/components/guide/guide-search";

export const metadata: Metadata = {
  alternates: { canonical: "/guide" },
  openGraph: { type: "website", siteName: "이별노트", locale: "ko_KR", title: "심리 노트 — 연애와 이별을 심리학으로 읽어요", description: "회피형·불안형 애착, 노컨택, 재회, 차단까지. 연구를 바탕으로 쓴 연애·이별 심리 글.", images: [{ url: "/og/guide.png", width: 1200, height: 630 }] },
  title: "심리 노트 — 이별노트",
  description: "연애와 이별을 심리학 연구로 읽는 글. 애착, 갈등, 노컨택, 재회까지.",
};

export default function GuideIndex() {
  return (
    <AppShell tabs className="gap-6">
      <SectionHead as="h1" kicker="심리 노트" title="연애와 이별을 심리학으로 읽어요" sub="연구를 바탕으로 쓴 글이에요. 궁금한 걸 검색해 보세요." />
      <GuideSearch />
    </AppShell>
  );
}
