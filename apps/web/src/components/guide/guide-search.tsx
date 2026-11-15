"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Search, X } from "lucide-react";
import { GUIDE_TOPICS, searchGuide } from "@/lib/guide";
import { cn } from "@/lib/utils";

const SUGGESTIONS = ["차단", "회피형", "재회", "읽씹", "노컨택", "권태기"];

/**
 * 심리 노트 검색: 글 수가 적어 브라우저에서 바로 거른다.
 * 검색어는 주소(?q=)에 넣지 않는다 — 이별 고민이 담긴 말이 서버 로그·공유 링크에 남지 않게.
 */
export function GuideSearch() {
  const [q, setQ] = useState("");
  const [topic, setTopic] = useState<string | null>(null);

  const results = useMemo(() => searchGuide(q, topic), [q, topic]);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3">
        <label className="relative block">
          <span className="sr-only">심리 노트 검색</span>
          <Search className="pointer-events-none absolute left-4 top-1/2 size-[18px] -translate-y-1/2 text-muted-foreground" strokeWidth={1.5} aria-hidden />
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="궁금한 걸 적어 보세요. 예: 차단, 회피형, 읽씹"
            className="h-12 w-full rounded-full bg-card pl-11 pr-11 text-[16px] ring-1 ring-border outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring [&::-webkit-search-cancel-button]:hidden"
          />
          {q && (
            <button type="button" onClick={() => setQ("")} aria-label="검색어 지우기"
              className="absolute right-3 top-1/2 flex size-7 -translate-y-1/2 items-center justify-center rounded-full text-muted-foreground hover:bg-muted">
              <X className="size-4" strokeWidth={1.5} aria-hidden />
            </button>
          )}
        </label>
        {!q && (
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <span className="text-muted-foreground">많이 찾는 말</span>
            {SUGGESTIONS.map((s) => (
              <button key={s} type="button" onClick={() => setQ(s)}
                className="rounded-full px-3 py-1 text-secondary-foreground ring-1 ring-border transition-colors hover:bg-muted">{s}</button>
            ))}
          </div>
        )}
      </div>

      <div className="flex flex-wrap gap-2" role="group" aria-label="주제">
        {[null, ...GUIDE_TOPICS].map((t) => (
          <button key={t ?? "all"} type="button" onClick={() => setTopic(t)} aria-pressed={topic === t}
            className={cn(
              "rounded-full px-3.5 py-1.5 text-sm transition-colors",
              topic === t ? "bg-foreground text-background" : "bg-muted/70 text-secondary-foreground hover:bg-muted",
            )}>
            {t ?? "전체"}
          </button>
        ))}
      </div>

      <p className="text-sm text-muted-foreground" aria-live="polite">
        {q || topic ? `${results.length}개의 글` : `전체 ${results.length}개의 글`}
      </p>

      {results.length > 0 ? (
        <ul className="flex flex-col divide-y divide-border border-y border-border">
          {results.map((p) => (
            <li key={p.slug}>
              <Link href={`/guide/${p.slug}`} className="group flex flex-col gap-2 py-6">
                <span className="font-hand text-xl leading-none text-primary">{p.topic}</span>
                <span className="font-serif text-[22px] leading-snug group-hover:underline group-hover:underline-offset-4">{p.title}</span>
                <span className="text-[15px] leading-7 text-muted-foreground">{p.summary}</span>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <div className="flex flex-col gap-3 rounded-xl bg-muted/70 p-5 text-[16px] leading-7">
          <p>&lsquo;{q}&rsquo;에 맞는 글을 아직 쓰지 못했어요.</p>
          <p className="text-secondary-foreground">
            우리 이야기에 대한 답은 두 사람의 대화에 있을지도 몰라요.{" "}
            <Link href="/analyze" className="text-primary underline underline-offset-4">내 대화로 알아보기</Link>
          </p>
        </div>
      )}
    </div>
  );
}
