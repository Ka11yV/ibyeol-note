"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";
import { detectSelfHarm, maskText } from "@reconnect/analyzer";
import { Button } from "@/components/ui/button";
import { SafetyBanner } from "@/components/result/safety-banner";
import { MAJOR_CARDS } from "@/lib/tarot/cards";
import { FOLLOWUP_LIMIT, type TarotFollowup } from "@/lib/tarot/spread";
import { TarotCard } from "./tarot-card";

/**
 * 이어서 묻기: 리더가 먼저 "더 궁금한 게 있나요?" 하고 질문을 건넨다. 남은 횟수는 보여 주지 않고,
 * 다섯 번째 답에서 리더가 오늘의 리딩을 자연스럽게 맺는다.
 */
export function TarotFollowups({ id, token, initial, suggestions, blocked }: {
  id: string; token: string; initial: TarotFollowup[]; suggestions: string[]; blocked: boolean;
}) {
  const [items, setItems] = useState(initial);
  const [question, setQuestion] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [safety, setSafety] = useState(false);

  const done = items.length >= FOLLOWUP_LIMIT;
  const next = items.length ? items[items.length - 1].nextQuestions : suggestions;

  async function ask(q: string) {
    const text = q.trim();
    if (text.length < 2 || busy) return;
    setBusy(true); setError(null);
    try {
      const res = await fetch(`/api/tarot/${id}/followup?t=${encodeURIComponent(token)}`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: maskText(text).slice(0, 200), clientSafetyFlag: detectSelfHarm([text]) }),
      });
      if (res.status === 410) { setError("오늘 카드들이 할 이야기는 여기까지예요."); return; }
      if (!res.ok) throw new Error(String(res.status));
      const r = (await res.json()) as { followup: TarotFollowup; safetyFlag: boolean };
      setItems((v) => [...v, r.followup]);
      if (r.safetyFlag) setSafety(true);
      setQuestion("");
    } catch {
      setError("카드를 뽑지 못했어요. 잠시 후 다시 물어봐 주세요.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="flex flex-col gap-6" aria-live="polite">
      {items.map((f, i) => {
        const c = MAJOR_CARDS[f.card.n];
        return (
          <div key={i} className="flex flex-col gap-4">
            <p className="ml-auto max-w-[85%] rounded-lg rounded-tr-sm bg-bubble-me px-3 py-2 text-[15px] leading-6">{f.question}</p>
            <div className="flex gap-4 rounded-2xl bg-card p-4 ring-1 ring-border sm:p-5">
              <div className="w-[76px] shrink-0 sm:w-[96px]"><TarotCard n={f.card.n} reversed={f.card.reversed} /></div>
              <div className="flex min-w-0 flex-col gap-2">
                <span className="font-hand text-[20px] leading-none text-primary">보충 카드 · {c.name}{f.card.reversed ? " 역방향" : ""}</span>
                <p className="font-serif text-[15px] leading-7 text-primary/90">{f.cardNote}</p>
                <p className="text-[16px] leading-8">{f.answer}</p>
              </div>
            </div>
            {f.closing && <p className="font-serif text-[17px] leading-8 text-secondary-foreground">{f.closing}</p>}
          </div>
        );
      })}

      {safety && <SafetyBanner />}

      {!done && (
        <div className="flex flex-col gap-3 rounded-2xl bg-muted/60 p-4 sm:p-5">
          <span className="font-hand text-[24px] leading-none text-primary">{items.length ? "또 궁금한 게 있나요?" : "더 궁금한 게 있나요?"}</span>
          <p className="text-sm leading-6 text-muted-foreground">물어보시면 덱에 남은 카드에서 한 장을 더 뽑아, 앞의 카드들과 엮어 답해 드려요.</p>
          {next.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {next.map((q) => (
                <button key={q} type="button" disabled={busy} onClick={() => ask(q)}
                  className="rounded-full bg-card px-3.5 py-2 text-left text-[14px] leading-5 ring-1 ring-border transition-colors hover:bg-background disabled:opacity-50">
                  {q}
                </button>
              ))}
            </div>
          )}
          <div className="flex gap-2">
            <input value={question} onChange={(e) => setQuestion(e.target.value)} maxLength={200} disabled={busy}
              onKeyDown={(e) => { if (e.key === "Enter" && !e.nativeEvent.isComposing) ask(question); }}
              placeholder={blocked ? "예: 이 마음을 어떻게 정리하면 좋을까요?" : "직접 물어보기"}
              className="h-11 min-w-0 flex-1 rounded-full bg-card px-4 text-[15px] ring-1 ring-border outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring" />
            <Button className="h-11 rounded-full px-5" disabled={busy || question.trim().length < 2} onClick={() => ask(question)}>
              {busy ? <Loader2 className="animate-spin" aria-hidden /> : "묻기"}
            </Button>
          </div>
          {busy && <p className="text-sm text-muted-foreground">덱에서 카드를 한 장 뽑고 있어요…</p>}
          {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
        </div>
      )}
    </section>
  );
}
