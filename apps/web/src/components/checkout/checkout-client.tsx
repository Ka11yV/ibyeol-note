"use client";

import { CheckoutEventNames, initializePaddle, type Paddle, type PaddleEventData } from "@paddle/paddle-js";
import { Check, Loader2, Lock } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { Button, buttonVariants } from "@/components/ui/button";
import type { PaddleClientConfig } from "@/lib/payments/paddle-config";
import { REFUND_DAYS } from "@/lib/operator";
import { resultPath } from "@/lib/recent-path";

const INCLUDED = [
  "두 사람의 애착 신호와 근거가 된 대화",
  "고트만 관계 지표와 갈등 패턴",
  "관계가 식어간 흐름과 이별 원인 가설",
  "재회에 대한 판단과 다가가는 전략",
  "다음 걸음 계획과 첫 메시지 초안",
];

/** 결제 완료 후 웹훅 반영을 기다리는 최대 시간 */
const CONFIRM_TIMEOUT_MS = 90_000;

type Phase = "loading" | "ready" | "opening" | "confirming" | "slow" | "error";

/**
 * 결제 화면. 가격은 Paddle 이 돌려준 문자열(formattedTotals)만 그대로 보여 준다.
 * 결제 성공은 Paddle 웹훅이 서버에 반영한 뒤에만 인정하고, 그때 결과 페이지로 보낸다.
 * (Paddle 에 넘기는 값에는 결과 링크의 접근 토큰을 넣지 않는다)
 */
export function CheckoutClient({ id, token, config, countryCode }: {
  id: string; token: string; config: PaddleClientConfig; countryCode?: string;
}) {
  const router = useRouter();
  const [paddle, setPaddle] = useState<Paddle | null>(null);
  const [price, setPrice] = useState<string | null>(null);
  const [phase, setPhase] = useState<Phase>("loading");
  const [error, setError] = useState<string | null>(null);
  const confirming = useRef(false);

  const waitForPaid = useCallback(async () => {
    if (confirming.current) return;
    confirming.current = true;
    setPhase("confirming");
    const started = Date.now();
    while (Date.now() - started < CONFIRM_TIMEOUT_MS) {
      try {
        const res = await fetch(`/api/analyses/${id}?t=${encodeURIComponent(token)}`, { cache: "no-store" });
        if (res.ok && ((await res.json()) as { isPaid: boolean }).isPaid) {
          paddleRef.current?.Checkout.close();
          router.replace(resultPath(id, token));
          return;
        }
      } catch { /* 일시 오류: 다시 시도 */ }
      await new Promise((r) => setTimeout(r, 2000));
    }
    setPhase("slow");
  }, [id, token, router]);

  const paddleRef = useRef<Paddle | null>(null);
  const onEvent = useRef<(e: PaddleEventData) => void>(() => {});
  onEvent.current = (e) => {
    if (e.name === CheckoutEventNames.CHECKOUT_COMPLETED) void waitForPaid();
    if (e.name === CheckoutEventNames.CHECKOUT_CLOSED && !confirming.current) setPhase("ready");
  };

  useEffect(() => {
    let cancelled = false;
    initializePaddle({
      environment: config.environment,
      token: config.clientToken,
      eventCallback: (e) => onEvent.current(e),
    })
      .then(async (p) => {
        if (cancelled) return;
        if (!p) throw new Error("init");
        paddleRef.current = p;
        setPaddle(p);
        const preview = await p.PricePreview({
          items: [{ priceId: config.priceId, quantity: 1 }],
          ...(countryCode ? { address: { countryCode } } : {}),   // 없으면 Paddle 이 IP로 판단
        });
        if (cancelled) return;
        setPrice(preview.data.details.lineItems[0]?.formattedTotals.total ?? null);
        setPhase("ready");
      })
      .catch(() => {
        if (cancelled) return;
        setError("결제 모듈을 불러오지 못했어요. 잠시 후 다시 시도해 주세요.");
        setPhase("error");
      });
    return () => { cancelled = true; };
  }, [config.environment, config.clientToken, config.priceId, countryCode]);

  const open = async () => {
    if (!paddle) return;
    setPhase("opening");
    setError(null);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, t: token }),
      });
      if (res.status === 409) {
        const { error: code } = (await res.json()) as { error: string };
        if (code === "already_paid") { router.replace(resultPath(id, token)); return; }
      }
      if (!res.ok) throw new Error(String(res.status));
      const { orderId } = (await res.json()) as { orderId: string };
      paddle.Checkout.open({
        items: [{ priceId: config.priceId, quantity: 1 }],
        customData: { order_id: orderId, analysis_id: id },
        settings: { displayMode: "overlay", variant: "one-page", locale: "ko" },
      });
    } catch {
      setError("결제를 시작하지 못했어요. 잠시 후 다시 시도해 주세요.");
      setPhase("ready");
    }
  };

  if (phase === "confirming" || phase === "slow") {
    return (
      <div className="flex flex-col items-center gap-4 pt-16 text-center" aria-live="polite">
        {phase === "confirming"
          ? <Loader2 className="size-8 animate-spin text-muted-foreground" aria-hidden />
          : <Check className="size-8 text-muted-foreground" aria-hidden />}
        <h1 className="font-serif text-[28px] leading-snug">{phase === "confirming" ? "결제를 확인하고 있어요" : "결제 확인이 늦어지고 있어요"}</h1>
        <p className="text-sm text-muted-foreground">
          {phase === "confirming"
            ? "잠시만 기다리면 상세 리포트로 이동해요."
            : "결제는 접수됐어요. 몇 분 뒤 결과 링크를 다시 열면 상세 리포트가 보여요."}
        </p>
        {phase === "slow" && (
          <Link href={resultPath(id, token)} className={buttonVariants({ size: "lg", className: "h-11 rounded-full px-6 text-[15px]" })}>결과로 돌아가기</Link>
        )}
      </div>
    );
  }

  return (
    <section className="flex flex-col gap-5 pt-6">
      <div className="flex items-center gap-2">
        <Lock className="size-4 text-muted-foreground" aria-hidden />
        <h1 className="font-serif text-[28px] leading-snug">상세 리포트</h1>
      </div>
      <ul className="flex flex-col gap-2 rounded-xl bg-card p-5 text-sm ring-1 ring-border">
        {INCLUDED.map((t) => (
          <li key={t} className="flex items-center gap-2">
            <Check className="size-4 shrink-0 text-muted-foreground" aria-hidden />
            {t}
          </li>
        ))}
      </ul>
      <div className="flex items-baseline justify-between px-1">
        <span className="text-sm text-muted-foreground">한 번 결제 · 이 분석 1건</span>
        <span className="text-2xl font-medium tabular-nums" aria-live="polite">
          {price ?? <Loader2 className="inline size-5 animate-spin text-muted-foreground" aria-label="가격 불러오는 중" />}
        </span>
      </div>
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      <Button size="lg" className="h-12 rounded-full text-base" disabled={phase !== "ready" || !price} onClick={open}>
        {phase === "opening" ? <Loader2 className="size-4 animate-spin" aria-hidden /> : null}
        결제하고 리포트 보기
      </Button>
      <p className="text-center text-xs leading-relaxed text-muted-foreground">
        결제는 Paddle.com이 판매자(Merchant of Record)로 처리해요. 결제가 확인되면 바로 상세 분석을 시작해서 1~2분 안에 리포트가 완성돼요.
        <br />
        결제하면 <Link href="/terms" target="_blank" className="underline underline-offset-4">이용약관</Link>과{" "}
        <Link href="/refund" target="_blank" className="underline underline-offset-4">환불 정책</Link>에 동의하는 것으로 봐요. {REFUND_DAYS}일 안에는 이유와 관계없이 환불받을 수 있어요.
        {config.environment === "sandbox" && <><br />테스트 환경이에요. 실제로 청구되지 않아요.</>}
      </p>
      <Link href={resultPath(id, token)} className="text-center text-sm text-muted-foreground underline underline-offset-4">결과로 돌아가기</Link>
    </section>
  );
}
