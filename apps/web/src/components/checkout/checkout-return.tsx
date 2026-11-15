"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { clearPendingCheckout, loadPendingCheckout, type PendingCheckout } from "@/lib/pending-checkout";
import { fill, OPERATOR } from "@/lib/operator";
import { resultPath, tarotPath } from "@/lib/recent-path";

/** 결제 완료 웹훅 반영을 기다리는 최대 시간 (그로블은 이동 전에 웹훅 응답을 최대 5초 기다려 줘서 보통 바로 끝난다) */
const CONFIRM_TIMEOUT_MS = 90_000;

type Phase = "confirming" | "slow" | "unknown";

/**
 * 그로블에서 돌아온 뒤: 이 기기에 적어 둔 결과를 찾아, 결제 반영을 확인하고 결과 화면으로 보낸다.
 * 다른 기기·브라우저로 결제해 정보가 없으면, 결과 링크를 다시 열도록 안내한다 (결제는 웹훅으로 이미 반영된다).
 */
export function CheckoutReturn() {
  const router = useRouter();
  const [phase, setPhase] = useState<Phase>("confirming");
  const [pending, setPending] = useState<PendingCheckout | null>(null);

  useEffect(() => {
    const p = loadPendingCheckout();
    if (!p) { setPhase("unknown"); return; }
    setPending(p);
    let stopped = false;
    (async () => {
      const started = Date.now();
      while (!stopped && Date.now() - started < CONFIRM_TIMEOUT_MS) {
        try {
          const tarot = p.kind === "tarot";
          const res = await fetch(`/api/${tarot ? "tarot" : "analyses"}/${p.id}?t=${encodeURIComponent(p.token)}`, { cache: "no-store" });
          if (res.ok && ((await res.json()) as { isPaid: boolean }).isPaid) {
            clearPendingCheckout();
            router.replace(tarot ? tarotPath(p.id, p.token) : resultPath(p.id, p.token));
            return;
          }
        } catch { /* 일시 오류: 다시 시도 */ }
        await new Promise((r) => setTimeout(r, 2000));
      }
      if (!stopped) setPhase("slow");
    })();
    return () => { stopped = true; };
  }, [router]);

  if (phase === "confirming") {
    return (
      <div className="flex flex-col items-center gap-4 pt-16 text-center" aria-live="polite">
        <Loader2 className="size-7 animate-spin text-muted-foreground" strokeWidth={1.5} aria-hidden />
        <h1 className="font-serif text-[28px] leading-snug">결제를 확인하고 있어요</h1>
        <p className="text-sm text-muted-foreground">확인되면 바로 이어서 보여 드려요.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-4 pt-16 text-center">
      <h1 className="font-serif text-[28px] leading-snug">
        {phase === "slow" ? "결제 확인이 늦어지고 있어요" : "결제가 끝났다면 결과 링크를 열어 주세요"}
      </h1>
      <p className="text-sm leading-6 text-muted-foreground">
        {phase === "slow"
          ? "결제가 접수됐다면 몇 분 안에 반영돼요. 결과 링크를 다시 열면 상세 분석이 시작돼요."
          : "다른 기기나 브라우저에서 결제했다면, 저장해 둔 결과 링크를 열면 상세 분석이 시작돼요."}
        <br />
        계속 안 되면 결과 링크와 함께 {fill(OPERATOR.email, "이메일")}로 알려 주세요.
      </p>
      {pending
        ? <Link href={pending.kind === "tarot" ? tarotPath(pending.id, pending.token) : resultPath(pending.id, pending.token)} className={buttonVariants({ size: "lg", className: "h-11 rounded-full px-6 text-[15px]" })}>결과로 돌아가기</Link>
        : <Link href="/analyze" className={buttonVariants({ size: "lg", variant: "outline", className: "h-11 rounded-full px-6 text-[15px]" })}>이전 분석 결과 보기</Link>}
    </div>
  );
}
