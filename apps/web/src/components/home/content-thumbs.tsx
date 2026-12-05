/**
 * 홈 콘텐츠 목록의 정사각 썸네일. 그림 대신 이 서비스의 재료(말풍선·카드·점수 막대·노트)로 그린다.
 * 바탕은 따뜻한 회색·장밋빛 두 가지, 강조는 펜 색 하나. 모두 장식이라 aria-hidden.
 */
import { PenMark, PenUnderline } from "@/components/notes/pen";
import { TarotCard } from "@/components/tarot/tarot-card";
import { cn } from "@/lib/utils";

const ROSE = "bg-[oklch(0.95_0.022_20)]";
const tile = "relative flex aspect-square w-full items-center md:aspect-[4/3] justify-center overflow-hidden rounded-xl";

export function ThumbTarot() {
  return (
    <div className={cn(tile, ROSE)} aria-hidden>
      <div className="flex w-[78%] items-start justify-center">
        <div className="w-[34%] -rotate-[10deg] translate-y-2"><TarotCard n={6} /></div>
        <div className="z-10 -mx-[6%] w-[38%]"><TarotCard n={17} /></div>
        <div className="w-[34%] rotate-[10deg] translate-y-2"><TarotCard n={19} /></div>
      </div>
    </div>
  );
}

export function ThumbSound() {
  // 가운데가 높은 소리 막대 (고정된 모양, 무작위 아님)
  const bars = [10, 18, 28, 22, 36, 48, 40, 56, 44, 34, 46, 30, 20, 26, 14, 8];
  return (
    <div className={cn(tile, "bg-band")} aria-hidden>
      <div className="flex h-[46%] items-center gap-[3px]">
        {bars.map((h, i) => (
          <span key={i} className={cn("w-[5px] rounded-full", i >= 5 && i <= 10 ? "bg-primary" : "bg-foreground/25")} style={{ height: `${h * 1.6}%` }} />
        ))}
      </div>
      <span className="absolute bottom-[9%] font-hand text-[19px] leading-none text-primary">오늘 밤의 곡</span>
    </div>
  );
}

export function ThumbLove() {
  return (
    <div className={cn(tile, ROSE, "flex-col items-stretch justify-center gap-2 px-[12%]")} aria-hidden>
      <p className="w-fit rounded-lg rounded-tl-sm bg-card px-2.5 py-1.5 text-[13px] leading-5">응</p>
      <p className="w-fit self-end rounded-lg rounded-tr-sm bg-bubble-me px-2.5 py-1.5 text-[13px] leading-5">오늘 뭐 했어? 나는…</p>
      <span className="absolute right-[10%] top-[6%] font-hand text-[44px] leading-none text-primary">?</span>
    </div>
  );
}

export function ThumbAttachment() {
  return (
    <div className={cn(tile, "bg-band")} aria-hidden>
      <div className="relative size-[66%]">
        <span className="absolute inset-x-0 top-1/2 h-px bg-foreground/25" />
        <span className="absolute inset-y-0 left-1/2 w-px bg-foreground/25" />
        <span className="absolute -top-1 left-1/2 ml-1.5 text-[11px] text-muted-foreground">불안</span>
        <span className="absolute right-0 top-1/2 mt-1 text-[11px] text-muted-foreground">회피</span>
        <span className="absolute left-[24%] top-[22%] size-3 rounded-full bg-series-me ring-2 ring-band" />
        <span className="absolute left-[68%] top-[64%] size-3 rounded-full bg-series-partner ring-2 ring-band" />
      </div>
    </div>
  );
}

export function ThumbFlags() {
  const rows = [["비난", 72], ["경멸", 30], ["방어", 88], ["담쌓기", 48]] as const;
  return (
    <div className={cn(tile, ROSE)} aria-hidden>
      <ul className="flex w-[74%] flex-col gap-2.5">
        {rows.map(([l, v], i) => (
          <li key={l} className="flex items-center gap-2">
            <span className="w-10 shrink-0 text-[11px] text-muted-foreground">{l}</span>
            <span className="h-1.5 flex-1 rounded-full bg-card">
              <span className={cn("block h-full rounded-full", i === 2 ? "bg-primary" : "bg-foreground/30")} style={{ width: `${v}%` }} />
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function ThumbGuide() {
  return (
    <div className={cn(tile, "bg-band")} aria-hidden>
      <div className="paper w-[74%] rotate-[2deg] rounded-[3px] py-3 pl-[calc(var(--margin-x)+8px)] pr-3">
        <p className="font-hand text-[16px] leading-7 text-foreground/80">괜찮아 보이는 것과</p>
        <p className="font-hand text-[16px] leading-7 text-foreground/80"><PenMark>괜찮은 것</PenMark>은 달라요</p>
      </div>
    </div>
  );
}

/** 대화 분석 (큰 카드용, 가로로 긴 썸네일) */
export function ThumbAnalyze() {
  return (
    <div className="paper relative flex h-full min-h-[168px] w-full flex-col justify-center gap-1.5 overflow-hidden rounded-xl py-5 pl-[calc(var(--margin-x)+14px)] pr-5" aria-hidden>
      <p className="relative w-fit rounded-lg rounded-tl-sm bg-bubble-partner px-3 py-1.5 text-[14px] leading-5">나만 기다리는 것 같아<PenUnderline /></p>
      <p className="w-fit self-end rounded-lg rounded-tr-sm bg-bubble-me px-3 py-1.5 text-[14px] leading-5">나중에 얘기하자</p>
      <span className="self-end pt-1 font-hand text-[18px] leading-none text-primary">↑ 대화를 미룸</span>
    </div>
  );
}
