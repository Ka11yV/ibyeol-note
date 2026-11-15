"use client";

import { useEffect, useState } from "react";
import { Loader2, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { savePendingCheckout } from "@/lib/pending-checkout";
import type { TarotDeepT } from "@/lib/tarot/spread";

/** 깊은 풀이 보여 주기 */
export function TarotDeepView({ deep }: { deep: TarotDeepT }) {
  return (
    <section className="paper relative flex flex-col gap-6 rounded-[4px] py-8 pl-[calc(var(--margin-x)+16px)] pr-6">
      <span className="tape" aria-hidden />
      <span className="font-hand text-[24px] leading-none text-primary">깊은 풀이</span>
      <h2 className="font-serif text-[24px] leading-snug">{deep.headline}</h2>
      {deep.positions.map((p) => (
        <div key={p.position} className="flex flex-col gap-1">
          <span className="text-xs text-muted-foreground">{p.position}</span>
          <p className="text-[16px] leading-8">{p.text}</p>
        </div>
      ))}
      <div className="flex flex-col gap-1">
        <span className="font-hand text-[22px] leading-none text-primary">카드의 답</span>
        <p className="text-[16px] leading-8">{deep.answer}</p>
      </div>
      <div className="flex flex-col gap-1">
        <span className="font-hand text-[22px] leading-none text-primary">지금 해 볼 수 있는 것</span>
        <p className="text-[16px] leading-8">{deep.advice}</p>
      </div>
      <p className="font-serif text-[17px] leading-8 text-secondary-foreground">{deep.closing}</p>
    </section>
  );
}

const LINES = ["카드를 다시 펼쳐 보고 있어요", "세 장을 이어서 읽고 있어요", "질문에 맞는 답을 고르고 있어요"];

/** 결제는 됐고 풀이가 아직 없을 때: 만들기를 요청하고 기다린다 */
export function TarotDeepLoader({ id, token, initialFailed }: { id: string; token: string; initialFailed: boolean }) {
  const [deep, setDeep] = useState<TarotDeepT | null>(null);
  const [failed, setFailed] = useState(false);
  const [line, setLine] = useState(0);
  const [attempt, setAttempt] = useState(initialFailed ? 0 : 1);

  useEffect(() => {
    if (attempt === 0) return;
    let stopped = false;
    const tick = setInterval(() => setLine((l) => Math.min(l + 1, LINES.length - 1)), 3000);
    (async () => {
      for (let i = 0; i < 40 && !stopped; i++) {
        try {
          const res = await fetch(`/api/tarot/${id}/deep?t=${encodeURIComponent(token)}`, { method: "POST" });
          if (res.ok) { setDeep(((await res.json()) as { deep: TarotDeepT }).deep); return; }
          if (res.status !== 409) { setFailed(true); return; }   // 409: 다른 탭에서 만드는 중 → 잠시 뒤 다시
        } catch { /* 잠시 뒤 다시 */ }
        await new Promise((r) => setTimeout(r, 3000));
      }
      if (!stopped) setFailed(true);
    })();
    return () => { stopped = true; clearInterval(tick); };
  }, [id, token, attempt]);

  if (deep) return <TarotDeepView deep={deep} />;
  if (failed || attempt === 0) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-2xl bg-muted/70 p-6 text-center">
        <p className="text-[15px] leading-7">풀이를 만들지 못했어요. 결제는 그대로 남아 있으니 다시 시도해 주세요.</p>
        <Button className="rounded-full" onClick={() => { setFailed(false); setAttempt((a) => a + 1); }}>다시 시도</Button>
      </div>
    );
  }
  return (
    <div className="flex items-center justify-center gap-2 rounded-2xl bg-muted/70 p-8 text-[15px] text-muted-foreground" aria-live="polite">
      <Loader2 className="size-4 animate-spin" aria-hidden />{LINES[line]}
    </div>
  );
}

/** 결제 전: 깊은 풀이 안내 + 결제 버튼 */
export function TarotDeepPaywall({ id, token, priceLabel, available, blocked }: {
  id: string; token: string; priceLabel: string; available: boolean; blocked: boolean;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function pay() {
    setBusy(true); setError(null);
    try {
      const res = await fetch(`/api/tarot/${id}/checkout?t=${encodeURIComponent(token)}`, { method: "POST" });
      if (res.status === 409) { window.location.reload(); return; }
      if (!res.ok) throw new Error(String(res.status));
      const { orderId, url } = (await res.json()) as { orderId: string; url: string };
      savePendingCheckout({ id, token, orderId, kind: "tarot" });
      window.location.href = url;
    } catch {
      setError("결제를 시작하지 못했어요. 잠시 후 다시 시도해 주세요.");
      setBusy(false);
    }
  }

  return (
    <section className="flex flex-col gap-4 rounded-2xl bg-card p-5 ring-1 ring-border sm:p-6">
      <span className="flex items-center gap-1.5 text-xs text-muted-foreground"><Lock className="size-3.5" strokeWidth={1.5} aria-hidden />깊은 풀이</span>
      <h2 className="font-serif text-[22px] leading-snug">세 장이 내 질문에 하는 이야기</h2>
      <ul className="flex flex-col gap-1.5 text-[15px] leading-7 text-secondary-foreground">
        <li>세 장을 하나의 이야기로 이어 읽은 흐름</li>
        <li>{blocked ? "지금 내 마음을 정리하는 데 카드가 하는 말" : "질문에 대한 카드의 답"}</li>
        <li>지금 해 볼 수 있는 것</li>
      </ul>
      {available ? (
        <Button size="lg" className="h-12 rounded-full text-base" disabled={busy} onClick={pay}>
          {busy ? <Loader2 className="animate-spin" aria-hidden /> : `${priceLabel} · 깊은 풀이 보기`}
        </Button>
      ) : (
        <p className="rounded-xl bg-muted/70 px-4 py-3 text-center text-[15px] text-muted-foreground">깊은 풀이는 곧 열려요</p>
      )}
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
    </section>
  );
}
