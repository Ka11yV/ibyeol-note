"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ChevronRight, History } from "lucide-react";
import { tarotPath } from "@/lib/recent-path";
import { loadRecentTarot, removeRecentTarot, saveRecentTarot, type RecentTarot } from "@/lib/recent-tarot";
import { MAJOR_CARDS } from "@/lib/tarot/cards";

/** 결과 화면에서: 이 타로를 이 기기 목록에 남긴다 */
export function RememberTarot(item: RecentTarot) {
  useEffect(() => { saveRecentTarot(item); }, [item.id, item.token]);   // eslint-disable-line react-hooks/exhaustive-deps
  return null;
}

/** 타로 첫 화면에서: 이 기기에서 본 타로. 기간이 지나 열리지 않는 건 목록에서 뺀다 */
export function RecentTarotList() {
  const [items, setItems] = useState<RecentTarot[]>([]);
  useEffect(() => {
    const list = loadRecentTarot();
    setItems(list);
    (async () => {
      const dead: string[] = [];
      await Promise.all(list.map(async (r) => {
        try {
          const res = await fetch(`/api/tarot/${r.id}?t=${encodeURIComponent(r.token)}`, { cache: "no-store" });
          if (res.status === 404) dead.push(r.id);
        } catch { /* 네트워크 오류면 그대로 둔다 */ }
      }));
      if (dead.length) { removeRecentTarot(dead); setItems((v) => v.filter((r) => !dead.includes(r.id))); }
    })();
  }, []);
  if (!items.length) return null;
  return (
    <section className="flex flex-col gap-3">
      <h2 className="flex items-center gap-1.5 text-[15px] font-medium"><History className="size-4" aria-hidden />이전에 본 타로</h2>
      <ul className="flex flex-col gap-2">
        {items.map((r) => (
          <li key={r.id}>
            <Link href={tarotPath(r.id, r.token)} className="flex items-center justify-between gap-3 rounded-xl bg-card px-4 py-3 ring-1 ring-border hover:bg-muted/60">
              <span className="flex min-w-0 flex-col gap-0.5">
                <span className="truncate text-[15px]">{r.question}</span>
                <span className="truncate text-xs text-muted-foreground">
                  {r.cards.map((n) => MAJOR_CARDS[n]?.name).filter(Boolean).join(" · ")} ·{" "}
                  {new Date(r.createdAt).toLocaleString("ko-KR", { timeZone: "Asia/Seoul", month: "long", day: "numeric", hour: "numeric", minute: "2-digit" })}
                </span>
              </span>
              <ChevronRight className="size-4 shrink-0 text-muted-foreground" aria-hidden />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
