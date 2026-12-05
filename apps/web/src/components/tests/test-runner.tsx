"use client";
/**
 * 심리 테스트 진행: 한 문항씩, 고르면 0.25초 뒤 다음 문항. 위에 진행 막대, '이전'으로 되돌리기.
 * 다 답하면 결과 주소로 간다(/tests/<slug>/r/<key>?s=점수). 답은 서버로 보내지 않는다.
 */
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { track } from "@/lib/track";
import { scrollToTopOf } from "@/lib/scroll";
import { encodeScores, scoreAnswers, testBySlug } from "@/lib/tests/catalog";
import { cn } from "@/lib/utils";

const ev = (slug: string) => slug.replace(/-/g, "_");

export function TestRunner({ slug }: { slug: string }) {
  const t = testBySlug(slug)!;
  const router = useRouter();
  const [i, setI] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const [chosen, setChosen] = useState<number | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const n = t.questions.length;

  useEffect(() => { track("test_start", ev(slug)); }, [slug]);

  function choose(k: number) {
    if (chosen !== null) return;
    setChosen(k);
    const next = [...answers.slice(0, i), k];
    setTimeout(() => {
      setAnswers(next); setChosen(null);
      if (i + 1 < n) { setI(i + 1); scrollToTopOf(root.current); return; }
      const s = scoreAnswers(t, next);
      track("test_done", ev(slug));
      router.push(`/tests/${slug}/r/${t.pick(s)}?s=${encodeScores(t, s)}`);
    }, 250);
  }

  const q = t.questions[i];
  return (
    <div ref={root} className="flex flex-col gap-6">
      <div className="flex items-center gap-3">
        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
          <div className="h-full rounded-full bg-primary transition-[width] duration-300" style={{ width: `${((i + (chosen !== null ? 1 : 0)) / n) * 100}%` }} />
        </div>
        <span className="text-xs tabular-nums text-muted-foreground">{i + 1} / {n}</span>
      </div>

      <h2 key={i} className="animate-in fade-in slide-in-from-right-4 min-h-[88px] font-serif text-[23px] leading-snug duration-300">{q.text}</h2>

      <ul className="flex flex-col gap-2.5" role="radiogroup" aria-label="보기">
        {q.options.map((o, k) => {
          const on = chosen === k || (chosen === null && answers[i] === k);
          return (
            <li key={`${i}-${k}`}>
              <button type="button" role="radio" aria-checked={on} onClick={() => choose(k)}
                className={cn("w-full rounded-xl px-5 py-4 text-left text-[16px] ring-1 transition-colors",
                  on ? "bg-foreground text-background ring-foreground" : "bg-card ring-border hover:bg-muted")}>
                {o.label}
              </button>
            </li>
          );
        })}
      </ul>

      {i > 0 && (
        <button type="button" onClick={() => setI(i - 1)} className="flex items-center gap-1 self-start py-1 text-sm text-muted-foreground hover:text-foreground">
          <ChevronLeft className="size-4" aria-hidden />이전 문항
        </button>
      )}
      <p className="text-xs text-muted-foreground">답은 이 기기에서만 계산하고 어디에도 저장하지 않아요.</p>
    </div>
  );
}
