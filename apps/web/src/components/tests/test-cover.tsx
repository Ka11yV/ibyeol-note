/** 테스트 표지: 연한 바탕에 캐릭터 하나, 바닥 그림자와 작은 하트 둘. 글씨는 카드 아래에 따로 둔다. */
import { COVER, MASCOT_ALT, mascotSrc } from "@/lib/tests/mascot";
import { cn } from "@/lib/utils";

export function TestCover({ slug, className }: { slug: string; className?: string }) {
  const c = COVER[slug] ?? COVER["did-they-love-me"];
  return (
    <div className={cn("relative flex items-end justify-center overflow-hidden", className)} style={{ background: c.bg }}>
      <Heart className="absolute left-[14%] top-[18%] w-[9%] -rotate-12" fill={c.dots} />
      <Heart className="absolute right-[16%] top-[30%] w-[6%] rotate-12" fill={c.dots} />
      <span className="absolute bottom-[9%] left-1/2 h-[7%] w-[46%] -translate-x-1/2 rounded-[50%] bg-black/[0.06] blur-[2px]" aria-hidden />
      {/* eslint-disable-next-line @next/next/no-img-element -- 작은 정적 그림 */}
      <img src={mascotSrc(c.pose)} alt={MASCOT_ALT[c.pose]} width={240} height={240}
        className="relative mb-[10%] h-[64%] max-w-[78%] w-auto object-contain transition-transform duration-300 group-hover:-translate-y-1" />
    </div>
  );
}

function Heart({ className, fill }: { className?: string; fill: string }) {
  return (
    <svg viewBox="0 0 24 22" className={className} aria-hidden>
      <path d="M12 21s-9-5.6-9-12.2C3 5 5.6 2.5 8.6 2.5c1.6 0 2.7.8 3.4 1.9.7-1.1 1.8-1.9 3.4-1.9C18.4 2.5 21 5 21 8.8 21 15.4 12 21 12 21z" fill={fill} />
    </svg>
  );
}
