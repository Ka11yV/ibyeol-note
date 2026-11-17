"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { Loader2, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { savePendingCheckout } from "@/lib/pending-checkout";
import { EXTRA_POSITIONS, isDeepV2, type StoredTarotDeep } from "@/lib/tarot/spread";
import type { TarotVerdict } from "@/lib/tarot/verdict";
import { TarotBack } from "./tarot-card";
import { DeepPreviewBlur, InAppNotice, PayNote, UnpaidReturnCard, useInApp, useReturnedUnpaid, useTarotFunnel } from "./pay-helpers";

function Label({ children }: { children: React.ReactNode }) {
  return <span className="font-hand text-[22px] leading-none text-primary">{children}</span>;
}

type Verdict = Omit<TarotVerdict, "score">;

/** 카드의 답: 다섯 장으로 서버가 정한 판정 한마디와 속도. 결제 전에도 보인다 */
export function TarotVerdictCard({ verdict, why, note }: { verdict: Verdict; why?: string | null; note?: string }) {
  return (
    <section className="flex flex-col gap-2 rounded-2xl bg-card p-5 ring-1 ring-border sm:p-6" aria-label="카드의 답">
      <Label>카드의 답</Label>
      <p className="font-serif text-[30px] leading-tight text-primary md:text-[34px]">{verdict.label}</p>
      {verdict.tempo && (
        <p className="text-[15px] text-secondary-foreground">
          <span className="text-muted-foreground">속도</span> · {verdict.tempo.label}
        </p>
      )}
      {why && <p className="pt-1 text-[16px] leading-8">{why}</p>}
      {note && <p className="pt-1 text-sm leading-6 text-muted-foreground">{note}</p>}
    </section>
  );
}

/** 깊은 풀이 보여 주기 (새 형식: 카드 상징·자리별 풀이·카드 사이의 이야기·그 사람의 마음 / 예전 형식도 그대로 보여 준다) */
export function TarotDeepView({ deep, verdict }: { deep: StoredTarotDeep; verdict?: Verdict | null }) {
  if (!isDeepV2(deep)) {
    return (
      <section className="paper relative flex flex-col gap-6 rounded-[4px] py-8 pl-[calc(var(--margin-x)+16px)] pr-6">
        <span className="tape" aria-hidden />
        <Label>깊은 풀이</Label>
        <h2 className="font-serif text-[24px] leading-snug">{deep.headline}</h2>
        {deep.positions.map((p) => (
          <div key={p.position} className="flex flex-col gap-1">
            <span className="text-xs text-muted-foreground">{p.position}</span>
            <p className="text-[16px] leading-8">{p.text}</p>
          </div>
        ))}
        <div className="flex flex-col gap-1"><Label>카드의 답</Label><p className="text-[16px] leading-8">{deep.answer}</p></div>
        <div className="flex flex-col gap-1"><Label>지금 해 볼 수 있는 것</Label><p className="text-[16px] leading-8">{deep.advice}</p></div>
        <p className="font-serif text-[17px] leading-8 text-secondary-foreground">{deep.closing}</p>
      </section>
    );
  }
  // 판정은 판정을 알고 쓴 풀이(verdictWhy가 있는 것)에만 붙인다. 예전 풀이와 어긋나지 않게
  const showVerdict = !!verdict && !!deep.verdictWhy;
  return (
    <div className="flex flex-col gap-6">
    {showVerdict && <TarotVerdictCard verdict={verdict} why={deep.verdictWhy} />}
    <section className="paper relative flex flex-col gap-8 rounded-[4px] py-8 pl-[calc(var(--margin-x)+16px)] pr-6">
      <span className="tape" aria-hidden />
      <div className="flex flex-col gap-3">
        <Label>깊은 풀이</Label>
        <h2 className="font-serif text-[24px] leading-snug md:text-[26px]">{deep.headline}</h2>
        <p className="text-[16px] leading-8 text-secondary-foreground">{deep.overview}</p>
      </div>

      {deep.cards.map((c) => (
        <div key={c.position} className="flex flex-col gap-2 border-t border-foreground/10 pt-6">
          <span className="text-xs text-muted-foreground">{c.position}</span>
          <p className="font-serif text-[16px] leading-7 text-primary">{c.symbol}</p>
          <p className="text-[16px] leading-8">{c.reading}</p>
        </div>
      ))}

      <div className="flex flex-col gap-2 border-t border-foreground/10 pt-6">
        <Label>카드들이 함께 하는 이야기</Label>
        <p className="text-[16px] leading-8">{deep.interplay}</p>
      </div>
      {deep.theirHeart && (
        <div className="flex flex-col gap-2">
          <Label>그 사람의 마음</Label>
          <p className="text-[16px] leading-8">{deep.theirHeart}</p>
        </div>
      )}
      <div className="flex flex-col gap-2">
        <Label>카드의 답</Label>
        <p className="text-[16px] leading-8">{deep.answer}</p>
      </div>
      <div className="flex flex-col gap-3">
        <Label>지금 해 볼 수 있는 것</Label>
        <ol className="flex flex-col gap-3">
          {deep.advice.map((a, i) => (
            <li key={i} className="grid grid-cols-[24px_1fr] text-[16px] leading-8">
              <span className="font-serif tabular-nums text-primary">{i + 1}</span><span>{a}</span>
            </li>
          ))}
        </ol>
      </div>
      <div className="flex flex-col gap-1 rounded-xl bg-background/70 p-4">
        <span className="text-xs text-muted-foreground">오늘 밤 스스로에게</span>
        <p className="font-serif text-[18px] leading-8">{deep.reflection}</p>
      </div>
      <p className="font-serif text-[17px] leading-8 text-secondary-foreground">{deep.closing}</p>
    </section>
    </div>
  );
}

const LINES = ["카드를 다시 펼쳐 보고 있어요", "그림 속 상징을 읽고 있어요", "카드들을 하나의 이야기로 잇고 있어요", "질문에 맞는 답을 고르고 있어요"];

/** 결제는 됐고 풀이가 아직 없을 때: 만들기를 요청하고 기다린다 */
export function TarotDeepLoader({ id, token, initialFailed, verdict }: { id: string; token: string; initialFailed: boolean; verdict?: Verdict | null }) {
  const router = useRouter();
  const [deep, setDeep] = useState<StoredTarotDeep | null>(null);
  const [failed, setFailed] = useState(false);
  const [line, setLine] = useState(0);
  const [attempt, setAttempt] = useState(initialFailed ? 0 : 1);

  useEffect(() => {
    if (attempt === 0) return;
    let stopped = false;
    const tick = setInterval(() => setLine((l) => Math.min(l + 1, LINES.length - 1)), 6000);
    (async () => {
      for (let i = 0; i < 60 && !stopped; i++) {
        try {
          const res = await fetch(`/api/tarot/${id}/deep?t=${encodeURIComponent(token)}`, { method: "POST" });
          // 다 만들어지면 서버 화면을 다시 그려 '이어서 묻기'까지 함께 보여 준다
          if (res.ok) { setDeep(((await res.json()) as { deep: StoredTarotDeep }).deep); router.refresh(); return; }
          if (res.status !== 409) { setFailed(true); return; }   // 409: 다른 탭에서 만드는 중 → 잠시 뒤 다시
        } catch { /* 잠시 뒤 다시 */ }
        await new Promise((r) => setTimeout(r, 3000));
      }
      if (!stopped) setFailed(true);
    })();
    return () => { stopped = true; clearInterval(tick); };
  }, [id, token, attempt, router]);

  if (deep) return <TarotDeepView deep={deep} verdict={verdict} />;
  if (failed || attempt === 0) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-2xl bg-muted/70 p-6 text-center">
        <p className="text-[15px] leading-7">풀이를 만들지 못했어요. 결제는 그대로 남아 있으니 다시 시도해 주세요.</p>
        <Button className="rounded-full" onClick={() => { setFailed(false); setAttempt((a) => a + 1); }}>다시 시도</Button>
      </div>
    );
  }
  return (
    <div className="flex flex-col items-center gap-2 rounded-2xl bg-muted/70 p-8 text-center text-[15px] text-muted-foreground" aria-live="polite">
      <span className="flex items-center gap-2"><Loader2 className="size-4 animate-spin" aria-hidden />{LINES[line]}</span>
      <span className="text-xs">카드 다섯 장을 하나씩 읽느라 1분 안쪽 걸려요</span>
    </div>
  );
}

/** 결제 전 첫 풀이: 세 장의 이야기(무료) + 엎어 둔 '그 사람의 마음' 카드로 이어지는 문장의 앞부분 */
type Preview = { story: string; hookLead: string };

function usePreview(id: string, token: string, enabled: boolean) {
  const [preview, setPreview] = useState<Preview | null>(null);
  const [state, setState] = useState<"loading" | "ready" | "none">(enabled ? "loading" : "none");
  useEffect(() => {
    if (!enabled) return;
    let stopped = false;
    (async () => {
      try {
        const res = await fetch(`/api/tarot/${id}/preview?t=${encodeURIComponent(token)}`, { method: "POST" });
        if (!res.ok) throw new Error(String(res.status));
        const p = (await res.json()) as Preview;
        if (!stopped) { setPreview(p); setState("ready"); }
      } catch { if (!stopped) setState("none"); }   // 실패하면 예전 안내만 보여 준다
    })();
    return () => { stopped = true; };
  }, [id, token, enabled]);
  return { preview, state };
}

function Bars({ widths }: { widths: string[] }) {
  return (
    <div className="flex flex-col gap-2.5 py-1" aria-hidden>
      {widths.map((w, i) => <span key={i} className="h-3 animate-pulse rounded-full bg-muted" style={{ width: w }} />)}
    </div>
  );
}

/** 결제 전: 첫 풀이 + 엎어 둔 두 장 + 이어지는 문장 + 결제 버튼 */
export function TarotDeepPaywall({ id, token, priceLabel, available, blocked, extraCount, verdict }: {
  id: string; token: string; priceLabel: string; available: boolean; blocked: boolean; extraCount: number; verdict?: Verdict | null;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { preview, state } = usePreview(id, token, extraCount > 0);
  const track = useTarotFunnel(id, token);
  const inApp = useInApp();
  const returned = useReturnedUnpaid(id, useCallback(() => { setBusy(false); track("returned_unpaid"); }, [track]));
  const boxRef = useRef<HTMLDivElement>(null);

  // 결제 안내가 화면에 들어오면 한 번 기록 (앱 안 브라우저였는지도)
  useEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const io = new IntersectionObserver((es) => {
      if (!es.some((e) => e.isIntersecting)) return;
      io.disconnect();
      track("paywall_viewed");
    }, { threshold: 0.3 });
    io.observe(el);
    return () => io.disconnect();
  }, [track]);
  useEffect(() => { if (inApp) track("inapp_seen"); }, [inApp, track]);

  async function pay(retry = false) {
    track(retry ? "retry_clicked" : "checkout_clicked");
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

  const withPreview = state !== "none" && extraCount > 0;
  // 판정을 먼저 보여 주고, '왜'와 '무엇이 바뀌면'을 결제 뒤로 (차단 상황은 판정 대신 돌봄이라 그대로)
  const title = verdict && !blocked ? `카드는 왜 '${verdict.label}'라고 했을까요`
    : !extraCount ? "세 장이 내 질문에 하는 이야기"
    : withPreview ? (blocked ? "엎어 둔 두 장이 마저 하려는 이야기" : "그 사람의 마음 카드를 뒤집어 볼까요")
    : "카드 두 장을 더 펼쳐 볼까요";
  const cta = !extraCount ? "깊은 풀이 보기" : blocked ? "남은 두 장 보기" : "그 사람의 마음 보기";

  return (
    <section className="flex flex-col gap-6">
      {verdict && (
        <TarotVerdictCard verdict={verdict}
          note={blocked ? "차단은 그 사람이 분명하게 전한 마음이라, 카드는 다가가는 쪽보다 내 마음을 돌보는 쪽으로 읽었어요."
            : extraCount > 0 ? "엎어 둔 두 장까지 다섯 장으로 정한 답이에요. 왜 이렇게 나왔는지, 무엇이 바뀌면 달라지는지는 깊은 풀이에 있어요."
            : "왜 이렇게 나왔는지, 무엇이 바뀌면 달라지는지는 깊은 풀이에 있어요."} />
      )}
      {withPreview && (
        <div className="paper relative flex flex-col gap-3 rounded-[4px] py-7 pl-[calc(var(--margin-x)+14px)] pr-5 sm:pr-6" aria-live="polite">
          <span className="tape" aria-hidden />
          <Label>세 장이 먼저 한 이야기</Label>
          {preview ? <p className="text-[16px] leading-8">{preview.story}</p>
            : (
              <>
                <Bars widths={["100%", "94%", "86%", "60%"]} />
                <span className="text-xs text-muted-foreground">세 장을 이어서 읽고 있어요</span>
              </>
            )}
        </div>
      )}

      {returned && <UnpaidReturnCard inApp={inApp} busy={busy} onRetry={() => void pay(true)} />}

      <div ref={boxRef} className="flex flex-col gap-5 rounded-2xl bg-card p-5 ring-1 ring-border sm:p-6">
        <span className="flex items-center gap-1.5 text-xs text-muted-foreground"><Lock className="size-3.5" strokeWidth={1.5} aria-hidden />깊은 풀이</span>
        <h2 className="font-serif text-[22px] leading-snug">{title}</h2>

        {extraCount > 0 && (
          <div className="grid grid-cols-2 gap-4 sm:max-w-sm">
            {EXTRA_POSITIONS.slice(0, extraCount).map((p) => (
              <div key={p} className="flex flex-col items-center gap-2">
                <span className="font-hand text-[20px] leading-none text-primary">{p}</span>
                <div className="relative w-full">
                  <TarotBack className="rounded-[10px] shadow-[0_6px_16px_-8px_oklch(0.25_0.012_50/35%)]" />
                  <Lock className="absolute left-1/2 top-1/2 size-5 -translate-x-1/2 -translate-y-1/2 text-primary" strokeWidth={1.5} aria-hidden />
                </div>
              </div>
            ))}
          </div>
        )}

        {withPreview && (
          <div className="flex flex-col gap-2">
            <span className="font-hand text-[22px] leading-none text-primary">{blocked ? "엎어 둔 카드가 지금 나에게 하는 말" : "엎어 둔 카드가 말하는 그 사람의 마음"}</span>
            {preview ? (
              <p className="font-serif text-[17px] leading-8">
                {preview.hookLead}
                {/* 문장이 끊긴 자리: 나머지는 서버에서 보내지 않았다 */}
                <span className="text-muted-foreground"> …</span>
              </p>
            ) : <Bars widths={["100%", "70%"]} />}
          </div>
        )}

        <ul className="flex flex-col gap-1.5 text-[15px] leading-7 text-secondary-foreground">
          {extraCount > 0 && <li>{blocked ? "그 사람의 마음, 그리고 지금 내 마음을 붙잡고 있는 것" : "이어지는 그 사람의 마음, 그리고 우리 사이를 막고 있는 것"}</li>}
          <li>{verdict && !blocked ? `'${verdict.label}'가 나온 이유와, 무엇이 먼저 바뀌어야 하는지` : "질문에 대한 카드의 답"}</li>
          <li>카드 그림 속 상징으로 읽는 장마다의 깊은 풀이</li>
          <li>오늘부터 해 볼 수 있는 구체적인 행동 세 가지</li>
          <li>궁금한 게 생기면 보충 카드를 뽑아 이어서 물어보기</li>
        </ul>
        <DeepPreviewBlur sections={[
          verdict && !blocked ? `'${verdict.label}'가 나온 이유` : "카드가 질문에 하는 답",
          "무엇이 먼저 바뀌어야 하는지",
          "오늘부터 해 볼 행동 세 가지",
        ]} />
        {available && inApp && <InAppNotice inApp={inApp} onOpen={() => track("inapp_open_clicked")} />}
        {available ? (
          <div className="flex flex-col gap-3">
            <Button size="lg" className="h-12 rounded-full text-base" disabled={busy} onClick={() => void pay()}>
              {busy ? <Loader2 className="animate-spin" aria-hidden /> : `${priceLabel} · ${cta}`}
            </Button>
            <PayNote />
          </div>
        ) : (
          <p className="rounded-xl bg-muted/70 px-4 py-3 text-center text-[15px] text-muted-foreground">깊은 풀이는 곧 열려요</p>
        )}
        {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      </div>
    </section>
  );
}
