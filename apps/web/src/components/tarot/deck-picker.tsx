"use client";
/**
 * 카드 고르기: 섞기 → 78장이 활처럼 펼쳐짐 → 좌우로 넘기며 마음이 가는 카드를 고른다.
 * - 펼친 줄은 손가락으로 밀거나 마우스로 끌어서 넘긴다 (놓으면 잠깐 미끄러짐). 가로로 스크롤되고, 화면 가운데에서 멀어질수록 카드가 기울고 내려가 부채꼴처럼 보인다 (스크롤마다 직접 계산, 다시 그리기 없음).
 * - 고른 카드는 위로 떠오르고 번호가 붙으며, 위의 자리(나의 현재·상대의 현재·방해하는 것·해결책·우리의 미래)로 날아간다.
 * - 고른 자리는 마음을 담는 의식이고, 실제 카드는 서버가 무작위로 정한다 (tarot-ask 참고).
 */
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { TarotBack } from "./tarot-card";

const CARD_W = 76;     // 카드 너비 (px)
const STEP = 30;       // 펼친 줄에서 카드 사이 간격
const LIFT = 34;       // 고른 카드가 떠오르는 높이

export function DeckPicker({ count, pick, picked, onToggle, labels, disabled }: {
  count: number; pick: number; picked: number[]; onToggle: (i: number) => void; labels: readonly string[]; disabled?: boolean;
}) {
  const scroller = useRef<HTMLDivElement>(null);
  const cards = useRef<(HTMLButtonElement | null)[]>([]);
  const [phase, setPhase] = useState<"shuffle" | "spread" | "ready">("shuffle");
  const pickedRef = useRef(picked);
  pickedRef.current = picked;
  const phaseRef = useRef(phase);
  phaseRef.current = phase;

  // 부채꼴: 가운데에서 떨어진 정도로 기울기·높이를 정한다
  const layout = () => {
    const sc = scroller.current;
    if (!sc) return;
    const mid = sc.scrollLeft + sc.clientWidth / 2;
    const half = Math.max(160, sc.clientWidth / 2);
    cards.current.forEach((el, i) => {
      if (!el) return;
      const center = el.offsetLeft + CARD_W / 2;
      const d = Math.max(-1.6, Math.min(1.6, (center - mid) / half));
      const chosen = pickedRef.current.includes(i);
      const stacked = phaseRef.current === "shuffle";
      const dx = stacked ? mid - center : 0;
      el.style.transform = stacked
        ? `translateX(${dx}px) translateY(10px) rotate(${((i * 37) % 9) - 4}deg)`
        : `translateY(${d * d * 34 - (chosen ? LIFT : 0)}px) rotate(${d * 22}deg)`;
      el.style.zIndex = String(chosen ? 200 : 100 - Math.round(Math.abs(d) * 50) + (i % 2));
    });
  };

  useLayoutEffect(() => {
    const sc = scroller.current;
    if (!sc) return;
    // 가운데 카드가 화면 가운데에 오도록
    sc.scrollLeft = (sc.scrollWidth - sc.clientWidth) / 2;
    layout();
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    const t1 = setTimeout(() => setPhase("spread"), reduce ? 0 : 900);
    const t2 = setTimeout(() => setPhase("ready"), reduce ? 0 : 900 + 1100);
    return () => { clearTimeout(t1); clearTimeout(t2); };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- 처음 한 번만
  }, []);

  useEffect(() => { layout(); });   // 단계·고른 카드가 바뀔 때마다

  useEffect(() => {
    const sc = scroller.current;
    if (!sc) return;
    let frame = 0;
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(() => { frame = 0; layout(); }); };
    sc.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => { sc.removeEventListener("scroll", onScroll); window.removeEventListener("resize", onScroll); cancelAnimationFrame(frame); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // 마우스로 카드를 잡고 끌어서 넘기기 (손가락은 원래 스크롤로 넘어간다). 놓으면 잠깐 미끄러지듯 이어진다.
  const drag = useRef<{ x: number; left: number; lastX: number; lastT: number; v: number; moved: boolean } | null>(null);
  const suppressClick = useRef(false);
  const glide = useRef(0);
  useEffect(() => {
    const sc = scroller.current;
    if (!sc) return;
    const down = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || e.button !== 0) return;
      cancelAnimationFrame(glide.current);
      drag.current = { x: e.clientX, left: sc.scrollLeft, lastX: e.clientX, lastT: e.timeStamp, v: 0, moved: false };
      sc.style.cursor = "grabbing";
    };
    const move = (e: PointerEvent) => {
      const d = drag.current;
      if (!d) return;
      const dx = e.clientX - d.x;
      if (Math.abs(dx) > 5) d.moved = true;
      if (!d.moved) return;
      e.preventDefault();
      sc.scrollLeft = d.left - dx;
      const dt = Math.max(1, e.timeStamp - d.lastT);
      d.v = 0.8 * ((e.clientX - d.lastX) / dt) + 0.2 * d.v;
      d.lastX = e.clientX; d.lastT = e.timeStamp;
    };
    const up = () => {
      const d = drag.current;
      if (!d) return;
      drag.current = null;
      sc.style.cursor = "";
      if (!d.moved) return;
      suppressClick.current = true;   // 끌고 놓은 자리의 카드가 눌리지 않게
      let v = -d.v * 16;              // px/프레임
      const step = () => {
        if (Math.abs(v) < 0.5) return;
        sc.scrollLeft += v; v *= 0.93;
        glide.current = requestAnimationFrame(step);
      };
      glide.current = requestAnimationFrame(step);
    };
    sc.addEventListener("pointerdown", down);
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    return () => {
      sc.removeEventListener("pointerdown", down); window.removeEventListener("pointermove", move); window.removeEventListener("pointerup", up);
      cancelAnimationFrame(glide.current);
    };
  }, []);
  const mid = (count - 1) / 2;

  return (
    <div className="flex w-full flex-col items-center gap-5">
      {/* 고른 카드가 놓일 자리 */}
      <ol className={cn("grid w-full gap-2", pick >= 5 ? "max-w-[440px] grid-cols-5" : "max-w-[360px] grid-cols-3 gap-4")}>
        {labels.slice(0, pick).map((l, k) => (
          <li key={l} className="flex flex-col items-center gap-1.5">
            <span className="flex h-8 items-end text-center font-hand text-[15px] leading-[1.05] text-primary sm:text-[17px]">{l}</span>
            <div className={cn("relative aspect-[200/340] w-full max-w-[84px] rounded-[10px]",
              picked[k] === undefined ? "border border-dashed border-primary/40 bg-card/50" : "")}>
              {picked[k] !== undefined && (
                <span className="absolute inset-0 animate-in fade-in zoom-in-75 slide-in-from-bottom-8 duration-500">
                  <TarotBack className="rounded-[10px] shadow-[0_6px_16px_-8px_oklch(0.25_0.012_50/40%)]" />
                </span>
              )}
            </div>
          </li>
        ))}
      </ol>

      {/* 펼친 카드 줄 */}
      <div className="relative w-full">
        <div ref={scroller} role="group" aria-label={`펼친 카드 ${count}장, 좌우로 넘겨 고르기`}
          className={cn("no-scrollbar relative flex w-full cursor-grab select-none overflow-x-auto overflow-y-visible pb-14 pt-12 [scrollbar-width:none] [-webkit-overflow-scrolling:touch]",
            "[&::-webkit-scrollbar]:hidden")}
          style={{ paddingInline: `calc(50% - ${CARD_W / 2}px)` }}
          onClickCapture={(e) => { if (suppressClick.current) { suppressClick.current = false; e.stopPropagation(); e.preventDefault(); } }}
          onDragStart={(e) => e.preventDefault()}>
          {Array.from({ length: count }, (_, i) => {
            const order = picked.indexOf(i);
            const chosen = order >= 0;
            return (
              <button key={i} ref={(el) => { cards.current[i] = el; }} type="button" disabled={disabled || phase === "shuffle"}
                onClick={() => onToggle(i)} aria-pressed={chosen} aria-label={`${i + 1}번째 카드${chosen ? `, ${labels[order]} 자리` : ""}`}
                className="relative shrink-0 origin-[50%_160%] focus-visible:outline-none"
                style={{
                  width: CARD_W, marginLeft: i === 0 ? 0 : STEP - CARD_W,
                  transition: phase === "ready" ? "transform 180ms ease-out" : `transform 900ms cubic-bezier(.2,.8,.2,1) ${Math.abs(i - mid) * 9}ms`,
                }}>
                <span className={cn("block rounded-[10px] shadow-[-3px_3px_8px_-3px_oklch(0.25_0.012_50/35%)] transition-shadow",
                  chosen && "shadow-[0_0_0_3px_var(--background),0_0_0_5px_var(--primary),0_10px_24px_-8px_oklch(0.25_0.012_50/45%)]")}>
                  <TarotBack />
                </span>
                {chosen && <span className="absolute -top-7 left-1/2 -translate-x-1/2 font-hand text-[22px] leading-none text-primary">{order + 1}</span>}
              </button>
            );
          })}
        </div>
        {/* 화면 양 끝을 흐리게: 더 있다는 느낌 */}
        <div className="pointer-events-none absolute inset-y-0 left-0 w-10 bg-gradient-to-r from-background to-transparent" />
        <div className="pointer-events-none absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-background to-transparent" />
      </div>

      <p className={cn("text-sm text-muted-foreground transition-opacity duration-500", phase === "ready" ? "opacity-100" : "opacity-0")}>
        카드를 좌우로 끌어 넘기며, 마음이 가는 카드를 골라요
      </p>
    </div>
  );
}
