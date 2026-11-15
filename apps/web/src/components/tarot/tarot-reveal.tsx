"use client";

import { useEffect, useState } from "react";
import { MAJOR_CARDS } from "@/lib/tarot/cards";
import { ALL_POSITIONS, freeMeaning, type DrawnCard, type TarotKind, type TarotSituation } from "@/lib/tarot/spread";
import { cn } from "@/lib/utils";
import { TarotBack, TarotCard } from "./tarot-card";

const SEEN_KEY = (id: string) => `ibyeolnote:tarot-seen:${id}`;
const seenCount = (id: string) => { try { return Number(localStorage.getItem(SEEN_KEY(id)) ?? 0); } catch { return 0; } };
const markSeen = (id: string, n: number) => { try { localStorage.setItem(SEEN_KEY(id), String(n)); } catch { /* 무시 */ } };

function FlipCard({ card, label, open }: { card: DrawnCard; label: string; open: boolean }) {
  return (
    <div className="flex flex-col items-center gap-2">
      <span className="font-hand text-[19px] leading-none text-primary sm:text-[23px]">{label}</span>
      <div className="w-full [perspective:900px]">
        <div className={cn("relative w-full transition-transform duration-700 [transform-style:preserve-3d]", open && "[transform:rotateY(180deg)]")}>
          <div className="[backface-visibility:hidden]"><TarotBack className="rounded-[10px]" /></div>
          <div className="absolute inset-0 [backface-visibility:hidden] [transform:rotateY(180deg)]">
            <TarotCard n={card.n} reversed={card.reversed} eager className="h-full" />
          </div>
        </div>
      </div>
      <span className={cn("text-xs text-muted-foreground transition-opacity", open ? "opacity-100" : "opacity-0")}>
        {card.reversed ? "역방향" : "정방향"}
      </span>
    </div>
  );
}

/**
 * 뽑은 카드: 처음 열 때는 한 장씩 뒤집힌다(이 기기에서 이미 본 장은 앞면 그대로).
 * 결제 뒤에 처음 열면, 더 펼친 두 장이 이어서 뒤집힌다. 아래에 자리 이름과 기본 뜻.
 */
export function TarotReveal({ id, cards, kind, situation }: {
  id: string; cards: DrawnCard[]; kind: TarotKind; situation: TarotSituation;
}) {
  const [shown, setShown] = useState(0);   // 서버 렌더는 뒷면, 마운트 뒤 이 기기에서 이미 본 장까지 바로 연다
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const seen = seenCount(id);
    setShown(Math.min(seen, cards.length));
    setReady(true);
  }, [id, cards.length]);

  useEffect(() => {
    if (!ready) return;
    if (shown >= cards.length) { markSeen(id, cards.length); return; }
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    const t = setTimeout(() => setShown((s) => s + 1), reduce ? 50 : shown === 0 ? 600 : 850);
    return () => clearTimeout(t);
  }, [ready, shown, cards.length, id]);

  const main = cards.slice(0, 3);
  const extra = cards.slice(3);
  const allOpen = ready && shown >= cards.length;

  return (
    <div className="flex flex-col gap-10">
      <div className="grid grid-cols-3 gap-3 sm:gap-6">
        {main.map((c, i) => <FlipCard key={i} card={c} label={ALL_POSITIONS[i]} open={ready && i < shown} />)}
      </div>
      {extra.length > 0 && (
        <div className="mx-auto grid w-2/3 grid-cols-2 gap-3 sm:gap-6">
          {extra.map((c, i) => <FlipCard key={i} card={c} label={ALL_POSITIONS[3 + i]} open={ready && 3 + i < shown} />)}
        </div>
      )}

      <ol className={cn("flex flex-col gap-6 transition-opacity duration-500", allOpen ? "opacity-100" : "opacity-0")} aria-live="polite">
        {cards.map((c, i) => {
          const card = MAJOR_CARDS[c.n];
          return (
            <li key={i} className="flex flex-col gap-1.5 border-t border-border pt-5">
              <span className="text-xs text-muted-foreground">{ALL_POSITIONS[i]}</span>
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
