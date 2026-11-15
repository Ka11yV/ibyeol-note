"use client";

import { useEffect, useState } from "react";
import { Heart } from "lucide-react";
import { maskText } from "@reconnect/analyzer";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const KEY = (kind: string, id: string) => `ibyeolnote:reviewed:${kind}:${id}`;

/** 결과를 받은 뒤 짧은 후기. 이름·연락처는 받지 않고, 공개는 허락한 것만 나중에 골라 소개한다 */
export function ReviewPrompt({ kind, id, token }: { kind: "report" | "tarot"; id: string; token: string }) {
  const [done, setDone] = useState(true);   // 저장소 확인 전에는 숨긴다
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [allowPublic, setAllowPublic] = useState(false);
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);

  useEffect(() => {
    try { setDone(!!localStorage.getItem(KEY(kind, id))); } catch { setDone(false); }
  }, [kind, id]);

  async function submit() {
    if (!rating || busy) return;
    setBusy(true);
    try {
      const res = await fetch("/api/reviews", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind, id, t: token, rating, comment: comment.trim() ? maskText(comment.trim()).slice(0, 300) : undefined, allowPublic }),
      });
      if (res.ok || res.status === 409) {
        try { localStorage.setItem(KEY(kind, id), "1"); } catch { /* 무시 */ }
        setSent(true);
      }
    } finally {
      setBusy(false);
    }
  }

  if (sent) return <p className="rounded-xl bg-muted/70 p-4 text-center text-[15px]">고마워요. 남겨 주신 이야기는 더 좋은 노트를 만드는 데 쓸게요.</p>;
  if (done) return null;

  return (
    <section className="flex flex-col gap-3 rounded-2xl bg-card p-5 ring-1 ring-border">
      <span className="font-hand text-[22px] leading-none text-primary">한 줄 남기기</span>
      <h2 className="font-serif text-[20px] leading-snug">{kind === "report" ? "이 리포트가 도움이 됐나요?" : "오늘의 카드가 마음에 닿았나요?"}</h2>
      <div className="flex gap-1" role="radiogroup" aria-label="만족도">
        {[1, 2, 3, 4, 5].map((n) => (
          <button key={n} type="button" role="radio" aria-checked={rating === n} aria-label={`${n}점`} onClick={() => setRating(n)}
            className="rounded-full p-1.5 transition-transform hover:scale-110">
            <Heart className={cn("size-7", n <= rating ? "fill-primary text-primary" : "text-foreground/25")} strokeWidth={1.5} />
          </button>
        ))}
      </div>
      {rating > 0 && (
        <>
          <textarea value={comment} onChange={(e) => setComment(e.target.value)} maxLength={300} rows={2}
            placeholder="어떤 점이 좋았는지, 아쉬웠는지 (선택)"
            className="resize-none rounded-xl bg-background px-4 py-3 text-[15px] leading-7 ring-1 ring-border outline-none focus-visible:ring-2 focus-visible:ring-ring" />
          <label className="flex items-start gap-2 text-sm leading-6 text-secondary-foreground">
            <input type="checkbox" checked={allowPublic} onChange={(e) => setAllowPublic(e.target.checked)} className="mt-1.5 accent-[var(--primary)]" />
            익명 후기로 소개해도 괜찮아요 (이름이나 대화 내용은 싣지 않아요)
          </label>
          <Button className="w-fit rounded-full px-6" disabled={busy} onClick={submit}>남기기</Button>
        </>
      )}
    </section>
  );
}
