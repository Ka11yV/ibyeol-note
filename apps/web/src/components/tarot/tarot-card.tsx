/**
 * 이별노트 타로 카드 한 장.
 * 그림: 파멜라 콜먼 스미스의 1909년 원본 메이저 아르카나(퍼블릭 도메인, 1910년 무렵 인쇄본 스캔 — Wikimedia Commons)를
 * 이별노트 장미색 한 가지 잉크와 크림색 종이로 다시 입혔다(scripts/tarot/convert-rws.mjs). 영어 제목 띠는 잘라 내고 한글 이름을 단다.
 * 주의: 'Rider-Waite'는 상표라 서비스·광고에 그 이름을 쓰지 않는다.
 * reversed면 그림만 뒤집는다(이름은 바로 읽히게 둔다).
 */
import { cn } from "@/lib/utils";
import { MAJOR_CARDS } from "@/lib/tarot/cards";

export const tarotImage = (n: number) => `/tarot/major-${String(n).padStart(2, "0")}.webp`;

export function TarotCard({ n, reversed = false, className, eager = false }: {
  n: number; reversed?: boolean; className?: string; eager?: boolean;
}) {
  const card = MAJOR_CARDS[n];
  return (
    <figure className={cn(
      "flex flex-col gap-[4%] rounded-[10px] bg-[oklch(0.985_0.012_82)] p-[5%] pb-[4%] ring-1 ring-foreground/10",
      "shadow-[0_8px_20px_-12px_oklch(0.25_0.012_50/35%)]",
      className,
    )}>
      <div className="overflow-hidden rounded-[3px] ring-1 ring-primary/35">
        {/* eslint-disable-next-line @next/next/no-img-element -- 정적 webp, 최적화 서버 불필요 */}
        <img src={tarotImage(n)} alt={`${card.name}${reversed ? " (역방향)" : ""}`} width={640} height={1036}
          loading={eager ? "eager" : "lazy"}
          className={cn("block aspect-[640/1036] h-auto w-full object-cover", reversed && "rotate-180")} />
      </div>
      <figcaption className="text-center font-serif text-[clamp(13px,1.4vw,17px)] leading-tight">{card.name}</figcaption>
    </figure>
  );
}

/** 카드 뒷면 (뽑기 전) */
export function TarotBack({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 340" role="img" aria-label="타로 카드 뒷면" className={cn("block h-auto w-full", className)}>
      <rect x="1" y="1" width="198" height="338" rx="12" fill="var(--primary)" />
      <rect x="11" y="11" width="178" height="318" rx="6" fill="none" stroke="oklch(0.99 0.005 60 / 55%)" />
      <g fill="none" stroke="oklch(0.99 0.005 60 / 70%)" strokeWidth="1.6" strokeLinecap="round">
        <path d="M100 120 L100 220 M50 170 L150 170 M65 135 L135 205 M135 135 L65 205" strokeOpacity="0.5" />
        <circle cx="100" cy="170" r="30" />
        <circle cx="100" cy="170" r="46" strokeDasharray="2 6" />
      </g>
      <text x="100" y="306" textAnchor="middle" fontFamily="var(--font-serif)" fontSize="15" fill="oklch(0.99 0.005 60 / 85%)">이별노트</text>
    </svg>
  );
}
