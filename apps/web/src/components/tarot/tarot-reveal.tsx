"use client";

import { useEffect, useState } from "react";
import { MAJOR_CARDS } from "@/lib/tarot/cards";
import { freeMeaning, POSITIONS, type DrawnCard, type TarotKind, type TarotSituation } from "@/lib/tarot/spread";
import { cn } from "@/lib/utils";
import { TarotBack, TarotCard } from "./tarot-card";

/**
 * 뽑은 세 장: 처음 열 때(fresh)는 한 장씩 뒤집히고, 그 뒤로는 앞면 그대로.
 * 아래에 자리 이름과 무료 뜻.
 */
export function TarotReveal({ cards, kind, situation, fresh }: {
  cards: DrawnCard[]; kind: TarotKind; situation: TarotSituation; fresh: boolean;
}) {
  const [shown, setShown] = useState(fresh ? 0 : 3);
  const reduce = typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

  useEffect(() => {
    if (shown >= 3) return;
    const t = setTimeout(() => setShown((s) => s + 1), reduce ? 50 : shown === 0 ? 700 : 900);
    return () => clearTimeout(t);
  }, [shown, reduce]);

  return (
    <div className="flex flex-col gap-10">
      <div className="grid grid-cols-3 gap-3 sm:gap-6">
        {cards.map((c, i) => (
          <div key={i} className="flex flex-col items-center gap-2">
            <span className="font-hand text-[20px] leading-none text-primary sm:text-[24px]">{POSITIONS[i]}</span>
            <div className="w-full [perspective:900px]">
              <div className={cn("relative w-full transition-transform duration-700 [transform-style:preserve-3d]", i < shown && "[transform:rotateY(180deg)]")}>
                <div className="[backface-visibility:hidden]"><TarotBack className="rounded-[10px]" /></div>
                <div className="absolute inset-0 [backface-visibility:hidden] [transform:rotateY(180deg)]">
                  <TarotCard n={c.n} reversed={c.reversed} eager className="h-full" />
                </div>
              </div>
            </div>
            <span className={cn("text-xs text-muted-foreground transition-opacity", i < shown ? "opacity-100" : "opacity-0")}>
              {c.reversed ? "역방향" : "정방향"}
            </span>
          </div>
        ))}
      </div>

      <ol className={cn("flex flex-col gap-6 transition-opacity duration-500", shown >= 3 ? "opacity-100" : "opacity-0")} aria-live="polite">
        {cards.map((c, i) => {
          const card = MAJOR_CARDS[c.n];
          return (
            <li key={i} className="flex flex-col gap-1.5 border-t border-border pt-5">
              <span className="text-xs text-muted-foreground">{POSITIONS[i]}</span>
              <h3 className="font-serif text-xl">{card.name} <span className="text-base text-muted-foreground">{c.reversed ? "역방향" : "정방향"}</span></h3>
              <span className="text-sm text-primary">{card.keywords.join(" · ")}</span>
              <p className="text-[16px] leading-8 text-secondary-foreground">{freeMeaning(c, kind, situation)}</p>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
