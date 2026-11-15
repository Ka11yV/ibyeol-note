/**
 * 이별노트 타로 카드 한 장 (SVG). 크림색 종이 + 장미색 펜 선화 + 손으로 그은 듯 살짝 흔들리는 선.
 * reversed면 그림만 뒤집는다(번호·이름은 바로 읽히게 둔다).
 */
import { cn } from "@/lib/utils";
import { MAJOR_CARDS } from "@/lib/tarot/cards";
import { MAJOR_ART, ROMAN } from "./tarot-art";

export function TarotCard({ n, reversed = false, className }: { n: number; reversed?: boolean; className?: string }) {
  const art = MAJOR_ART[n];
  const card = MAJOR_CARDS[n];
  return (
    <svg viewBox="0 0 200 340" role="img" aria-label={`${card.name}${reversed ? " (역방향)" : ""}`}
      className={cn("block h-auto w-full drop-shadow-[0_6px_14px_oklch(0.25_0.012_50/18%)]", className)}>
      <defs>
        {/* 같은 정의가 여러 장에 있어도 내용이 같아 문제없다 */}
        <filter id="tarot-pen" x="-5%" y="-5%" width="110%" height="110%">
          <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="7" />
          <feDisplacementMap in="SourceGraphic" scale="2.2" />
        </filter>
      </defs>
      <rect x="1" y="1" width="198" height="338" rx="12" fill="oklch(0.985 0.012 82)" stroke="oklch(0.25 0.012 50 / 14%)" />
      <rect x="11" y="11" width="178" height="318" rx="6" fill="none" stroke="var(--primary)" strokeOpacity="0.45" strokeWidth="1" />
      <text x="100" y="44" textAnchor="middle" fontFamily="var(--font-serif)" fontSize="18" fill="var(--primary)">{ROMAN[n]}</text>
      <g filter="url(#tarot-pen)" transform={reversed ? "rotate(180 100 172)" : undefined}
        fill="none" stroke="var(--primary)" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        {art.lines.map((d, i) => <path key={i} d={d} />)}
        {art.dots?.map(([x, y, r], i) => <circle key={`d${i}`} cx={x} cy={y} r={r} fill="var(--primary)" stroke="none" />)}
      </g>
      <line x1="56" y1="284" x2="144" y2="284" stroke="var(--primary)" strokeOpacity="0.35" strokeWidth="1" />
      <text x="100" y="308" textAnchor="middle" fontFamily="var(--font-serif)" fontSize="19" fill="oklch(0.25 0.012 50)">{card.name}</text>
    </svg>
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
