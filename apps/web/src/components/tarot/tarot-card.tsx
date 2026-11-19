/**
 * 이별노트 타로 카드 한 장.
 * 그림: 파멜라 콜먼 스미스의 1909년 원본 78장(메이저 22 + 마이너 56, 퍼블릭 도메인, 1910년 무렵 인쇄본 스캔 — Wikimedia Commons)를
 * 채도를 낮춘 빈티지 색과 따뜻한 종이색으로 다시 입혔다(scripts/tarot/convert-rws.mjs). 영어 제목 띠는 잘라 내고 한글 이름을 단다.
 * 주의: 'Rider-Waite'는 상표라 서비스·광고에 그 이름을 쓰지 않는다.
 * reversed면 그림만 뒤집는다(이름은 바로 읽히게 둔다).
 */
import { cn } from "@/lib/utils";
import { CARDS } from "@/lib/tarot/deck";

export const tarotImage = (n: number) => (n < 22 ? `/tarot/major-${String(n).padStart(2, "0")}.webp` : `/tarot/minor-${n}.webp`);

export function TarotCard({ n, reversed = false, className, eager = false }: {
  n: number; reversed?: boolean; className?: string; eager?: boolean;
}) {
  const card = CARDS[n];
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

/** 카드 뒷면 (뽑기 전): 따뜻한 종이색 바탕에 장미색 무늬. 겹쳐 펼쳐도 한 장씩 보이게 테두리를 진하게 */
export function TarotBack({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 340" role="img" aria-label="타로 카드 뒷면" className={cn("block h-auto w-full", className)}>
      <rect x="1.5" y="1.5" width="197" height="337" rx="12" fill="oklch(0.965 0.022 72)" stroke="oklch(0.42 0.06 30 / 55%)" strokeWidth="2" />
      <rect x="12" y="12" width="176" height="316" rx="6" fill="none" stroke="var(--primary)" strokeOpacity="0.55" strokeWidth="1.2" />
      <rect x="18" y="18" width="164" height="304" rx="4" fill="none" stroke="var(--primary)" strokeOpacity="0.25" strokeWidth="1" />
      <g fill="none" stroke="var(--primary)" strokeLinecap="round" strokeOpacity="0.7" strokeWidth="1.4">
        <circle cx="100" cy="170" r="34" />
        <circle cx="100" cy="170" r="50" strokeDasharray="2 6" />
        <path d="M100 120 L100 220 M50 170 L150 170 M65 135 L135 205 M135 135 L65 205" strokeOpacity="0.35" />
        <path d="M100 152 L104 166 L118 170 L104 174 L100 188 L96 174 L82 170 L96 166 Z" fill="var(--primary)" fillOpacity="0.5" />
        <path d="M100 44 L100 64 M90 54 L110 54 M100 276 L100 296 M90 286 L110 286" strokeOpacity="0.5" />
      </g>
    </svg>
  );
}
