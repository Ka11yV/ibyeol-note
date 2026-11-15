"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ChevronRight, History } from "lucide-react";
import { loadRecent, removeRecent, resultPath, type RecentItem } from "@/lib/recent";

/**
 * 같은 브라우저에서 이전 결과 다시 열기 (명세 3-1). 저장소를 못 쓰면 아무것도 안 보인다.
 * 지웠거나 기간이 지났거나, 같은 대화를 다시 올려 새 링크로 바뀐 결과는 열리지 않으므로 목록에서 뺀다.
 */
export function RecentList() {
  const [items, setItems] = useState<RecentItem[]>([]);
  useEffect(() => {
    const list = loadRecent();
    setItems(list);
    (async () => {
      const dead: string[] = [];
      await Promise.all(list.map(async (r) => {
        try {
          const res = await fetch(`/api/analyses/${r.id}?t=${encodeURIComponent(r.token)}`, { cache: "no-store" });
          if (res.status === 404) dead.push(r.id);
        } catch { /* 네트워크 오류면 그대로 둔다 */ }
      }));
      if (dead.length) { removeRecent(dead); setItems((v) => v.filter((r) => !dead.includes(r.id))); }
    })();
  }, []);
  if (!items.length) return null;
  return (
    <section className="flex flex-col gap-2">
      <h2 className="flex items-center gap-1.5 text-[15px] font-medium"><History className="size-4" aria-hidden />이전 분석 결과</h2>
      <ul className="flex flex-col gap-2">
        {items.map((r) => (
          <li key={r.id}>
            <Link href={resultPath(r.id, r.token)} className="flex items-center justify-between rounded-xl bg-card px-4 py-3 text-sm ring-1 ring-border">
              {new Date(r.createdAt).toLocaleString("ko-KR", { timeZone: "Asia/Seoul", month: "long", day: "numeric", hour: "numeric", minute: "2-digit" })}
              <ChevronRight className="size-4 text-muted-foreground" aria-hidden />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
