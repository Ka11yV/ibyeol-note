/**
 * 사이트 공통 틀 (앱형). 폭 448px 한 열에 위 고정 헤더, 필요하면 카테고리 칩, 아래 탭바.
 * 데스크톱에서는 이 열이 가운데 종이 한 장처럼 놓이고 바깥은 조금 더 어두운 바탕(canvas).
 */
import { SiteFooter } from "@/components/legal/site-footer";
import { cn } from "@/lib/utils";
import { AppHeader } from "./app-header";
import { BottomNav } from "./bottom-nav";
import { CategoryTabs } from "./category-tabs";

export function AppShell({
  children, tabs = false, aside, padded = true, wide = false, className,
}: {
  children: React.ReactNode;
  /** 헤더 아래 카테고리 칩 (홈·목록 화면) */
  tabs?: boolean;
  /** 헤더 오른쪽, 메뉴 버튼 앞에 둘 짧은 글 (예: 단계 표시) */
  aside?: React.ReactNode;
  /** false면 본문 좌우 여백을 직접 잡는다 (홈처럼 꽉 찬 배너가 있는 화면) */
  padded?: boolean;
  /** 컴퓨터 화면에서 본문 폭: 기본은 읽기 좋은 폭(672px), wide면 넓게(1024px) */
  wide?: boolean;
  className?: string;
}) {
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-[448px] flex-col overflow-x-clip bg-background shadow-[0_0_0_1px_var(--border)] md:max-w-none md:shadow-none">
      <AppHeader aside={aside} />
      {tabs && <CategoryTabs />}
      <main className={cn("flex flex-1 flex-col",
        padded && "w-full gap-5 px-5 pb-12 pt-6 md:mx-auto md:px-8 md:pb-20 md:pt-12",
        padded && (wide ? "md:max-w-5xl" : "md:max-w-2xl"), className)}>{children}</main>
      <SiteFooter />
      <BottomNav />
    </div>
  );
}

/** 구역 사이 굵은 띠 (은하처럼 구역을 또렷하게 나눈다) */
export function Band() {
  return <div className="h-2 shrink-0 bg-band" aria-hidden />;
}

/** 구역 제목: 빨간 펜 손글씨 머리말 + 굵은 제목 */
export function SectionHead({ kicker, title, sub, as: Tag = "h2" }: { kicker?: string; title: string; sub?: string; as?: "h1" | "h2" }) {
  return (
    <div className="flex flex-col gap-2">
      {kicker && <span className="font-hand text-[21px] leading-none text-primary md:text-[24px]">{kicker}</span>}
      <Tag className="text-[22px] font-semibold leading-[1.35] tracking-[-0.01em] md:text-[30px]">{title}</Tag>
      {sub && <p className="text-[15px] leading-6 text-muted-foreground md:text-[16px] md:leading-7">{sub}</p>}
    </div>
  );
}
