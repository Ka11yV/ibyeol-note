"use client";

/**
 * 타로 결제 이탈 줄이기: 앱 안 브라우저 안내 · 결제 전 안내 · 결제하지 않고 돌아온 사람 붙잡기 · 깊은 풀이 미리보기 · 단계 측정.
 */
import { track } from "@/lib/track";
import { useCallback, useEffect, useRef, useState } from "react";
import { Check, Copy, ExternalLink, RotateCcw, ShieldCheck } from "lucide-react";
import { detectInApp, externalOpenUrl, IN_APP_NAME, type InApp } from "@/lib/in-app-browser";
import { loadPendingCheckout } from "@/lib/pending-checkout";
import type { TarotFunnelStep } from "@/lib/tarot/funnel-steps";
import { fill, OPERATOR } from "@/lib/operator";

/** 단계 기록 (한 화면에서 같은 단계는 한 번만 보낸다. 실패해도 화면에는 영향 없음) */
export function useTarotFunnel(id: string, token: string) {
  const sent = useRef(new Set<TarotFunnelStep>());
  return useCallback((step: TarotFunnelStep) => {
    if (sent.current.has(step)) return;
    sent.current.add(step);
    if (step === "paywall_viewed") track("tarot_paywall");
    if (step === "checkout_clicked" || step === "retry_clicked") track("tarot_pay_click");
    void fetch(`/api/tarot/${id}/funnel`, {
      method: "POST", headers: { "Content-Type": "application/json" }, keepalive: true,
      body: JSON.stringify({ t: token, step }),
    }).catch(() => {});
  }, [id, token]);
}

/** 이 기기가 앱 안 브라우저인지 (서버 렌더에서는 알 수 없어 화면에 붙은 뒤 판단) */
export function useInApp(): InApp | null {
  const [inApp, setInApp] = useState<InApp | null>(null);
  useEffect(() => setInApp(detectInApp(navigator.userAgent)), []);
  return inApp;
}

/** 이 타로를 결제하러 떠났다가 결제하지 않고 돌아왔는지. 뒤로 가기로 돌아온 화면(bfcache)도 다시 확인한다 */
export function useReturnedUnpaid(id: string, onReturn: () => void) {
  const [returned, setReturned] = useState(false);
  useEffect(() => {
    const check = () => {
      const p = loadPendingCheckout();
      const yes = !!p && p.kind === "tarot" && p.id === id;
      setReturned(yes);
      if (yes) onReturn();
    };
    check();
    const onShow = (e: PageTransitionEvent) => { if (e.persisted) check(); };
    window.addEventListener("pageshow", onShow);
    return () => window.removeEventListener("pageshow", onShow);
  }, [id, onReturn]);
  return returned;
}

/** 앱 안 브라우저 안내: 결제 버튼 위에 둔다 */
export function InAppNotice({ inApp, onOpen }: { inApp: InApp; onOpen: () => void }) {
  const [copied, setCopied] = useState(false);
  const [href, setHref] = useState("");
  useEffect(() => setHref(window.location.href), []);
  const direct = href ? externalOpenUrl(inApp, href) : null;
  const name = IN_APP_NAME[inApp.app];

  async function copy() {
    onOpen();
    try { await navigator.clipboard.writeText(href); setCopied(true); } catch { /* 복사 차단: 안내 문구로 대신 */ }
  }

  return (
    <div className="flex flex-col gap-3 rounded-xl bg-muted/70 p-4 text-[14px] leading-6">
      <p>
        지금 <b className="font-semibold">{name} 안의 브라우저</b>로 보고 있어요. 여기서는 휴대폰 인증이나 카드 앱 연결이 잘 안 될 수 있어요.
        {direct ? " 결제 전에 기본 브라우저로 열어 주세요." : " 오른쪽 위 ··· 를 눌러 ‘브라우저에서 열기’(Safari로 열기)를 골라 주세요."}
      </p>
      {direct ? (
        <a href={direct} onClick={onOpen}
          className="flex h-11 items-center justify-center gap-1.5 rounded-xl bg-foreground text-[15px] font-semibold text-background">
          <ExternalLink className="size-4" strokeWidth={1.75} aria-hidden />브라우저에서 열기
        </a>
      ) : (
        <button type="button" onClick={copy}
          className="flex h-11 items-center justify-center gap-1.5 rounded-xl bg-card text-[15px] font-medium ring-1 ring-border">
          {copied ? <Check className="size-4" strokeWidth={1.75} aria-hidden /> : <Copy className="size-4" strokeWidth={1.75} aria-hidden />}
          {copied ? "복사했어요. Safari 주소창에 붙여 넣어 주세요" : "이 화면 주소 복사하기"}
        </button>
      )}
      <p className="text-xs text-muted-foreground">이 화면 주소에는 내 타로를 여는 열쇠가 들어 있어요. 다른 사람에게 보내지 마세요.</p>
    </div>
  );
}

/** 결제 버튼 바로 아래: 어디로 가서 무엇을 하고, 어떻게 돌아오는지 */
export function PayNote() {
  return (
    <div className="flex flex-col gap-1.5 text-[13px] leading-5 text-muted-foreground">
      <p>결제는 그로블(결제 대행)에서 진행돼요 · 휴대폰 인증 한 번 · 1~2분이면 끝나요</p>
      <p>결제가 끝나면 자동으로 이 화면으로 돌아와 깊은 풀이가 열려요</p>
      <p className="flex items-center gap-1.5 text-secondary-foreground">
        <ShieldCheck className="size-4 shrink-0 text-primary" strokeWidth={1.75} aria-hidden />
        오류로 깊은 풀이가 만들어지지 않으면 전액 환불해 드려요
      </p>
    </div>
  );
}

/** 결제하지 않고 돌아온 사람에게: 다시 결제하기 + 막혔을 때 도움말 */
export function UnpaidReturnCard({ inApp, onRetry, busy }: { inApp: InApp | null; onRetry: () => void; busy: boolean }) {
  return (
    <div role="status" className="flex flex-col gap-3 rounded-2xl bg-[oklch(0.96_0.02_20)] p-5 ring-1 ring-primary/20">
      <p className="text-[16px] font-semibold">결제가 아직 완료되지 않았어요</p>
      <p className="text-[14px] leading-6 text-secondary-foreground">
        카드는 그대로 남아 있어요. 중간에 멈췄다면 다시 시도해 보세요.
      </p>
      <button type="button" onClick={onRetry} disabled={busy}
        className="flex h-11 items-center justify-center gap-1.5 rounded-xl bg-primary text-[15px] font-semibold text-primary-foreground disabled:opacity-60">
        <RotateCcw className="size-4" strokeWidth={1.75} aria-hidden />다시 결제하기
      </button>
      <ul className="flex flex-col gap-1 text-[13px] leading-5 text-muted-foreground">
        {inApp && <li>· 휴대폰 인증이 안 넘어갔다면 앱 안 브라우저 문제일 수 있어요. 위의 안내대로 기본 브라우저에서 열어 주세요.</li>}
        <li>· 이미 결제했는데 이 화면이 보이면 잠시 뒤 새로고침해 주세요. 결제는 자동으로 반영돼요.</li>
        <li>· 그래도 안 되면 {fill(OPERATOR.email, "이메일")}로 알려 주세요.</li>
      </ul>
    </div>
  );
}

/** 깊은 풀이에 실제로 들어가는 칸들을 흐리게 미리 보여 준다 (내용은 결제 뒤에 만들어서 지금은 모양만) */
export function DeepPreviewBlur({ sections }: { sections: string[] }) {
  const widths = [["100%", "92%", "70%"], ["96%", "84%"], ["100%", "88%", "60%"]];
  return (
    <div className="flex flex-col gap-4 rounded-xl bg-muted/50 p-4" aria-label="깊은 풀이에 들어 있는 것">
      {sections.map((s, i) => (
        <div key={s} className="flex flex-col gap-2">
          <span className="text-[14px] font-semibold text-foreground">{s}</span>
          <div className="flex flex-col gap-2 blur-[3px]" aria-hidden>
            {widths[i % widths.length].map((w, j) => <span key={j} className="h-2.5 rounded-full bg-foreground/15" style={{ width: w }} />)}
          </div>
        </div>
      ))}
    </div>
  );
}
