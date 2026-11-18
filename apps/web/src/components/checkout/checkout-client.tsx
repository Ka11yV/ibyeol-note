"use client";

import { track } from "@/lib/track";
import { Check, Loader2, Lock } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { savePendingCheckout } from "@/lib/pending-checkout";
import { PRICE_LABEL } from "@/lib/price";
import { resultPath } from "@/lib/recent-path";

const INCLUDED = [
  "두 사람의 애착 신호와 근거가 된 대화",
  "고트만 관계 지표와 갈등 패턴",
  "관계가 식어간 흐름과 이별 원인 가설",
  "재회에 대한 판단과 다가가는 전략",
  "다음 걸음 계획과 첫 메시지 초안",
];

/**
 * 결제 화면. [결제하기] → 서버에 주문을 만들고 → 그로블 결제창으로 이동한다.
 * 결제창 링크의 ?ref= 에는 우리 주문 ID만 싣는다 (결과 링크의 접근 토큰은 그로블로 보내지 않는다).
 * 결제 후 그로블이 /checkout/return 으로 돌려보내면, 이 기기에 남겨 둔 정보로 결과 화면을 찾는다.
 */
export function CheckoutClient({ id, token, productId }: { id: string; token: string; productId: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => { track("checkout_view"); }, []);

  const pay = async () => {
    setBusy(true);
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
      savePendingCheckout({ id, token, orderId });
      window.location.href = `https://groble.im/payment/${encodeURIComponent(productId)}?ref=${encodeURIComponent(orderId)}`;
    } catch {
      setError("결제를 시작하지 못했어요. 잠시 후 다시 시도해 주세요.");
      setBusy(false);
    }
  };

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
        <span className="text-2xl font-medium tabular-nums">{PRICE_LABEL}</span>
      </div>
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      <Button size="lg" className="h-12 rounded-full text-base" disabled={busy} onClick={pay}>
        {busy ? <Loader2 className="size-4 animate-spin" aria-hidden /> : null}
        결제하고 리포트 보기
      </Button>
      <p className="text-center text-xs leading-relaxed text-muted-foreground">
        결제는 그로블 결제창에서 진행돼요. 카드, 카카오페이, 네이버페이를 쓸 수 있어요.
        <br />
        상세 리포트는 결제 즉시 만들어지는 디지털 콘텐츠라, 리포트를 받은 뒤에는 청약철회가 제한돼요.
        리포트를 받기 전이거나 분석이 실패하면 전액 환불돼요.
        <br />
        분석에 쓸 가린 대화는 결제할 때까지 이 기기에만 24시간 보관돼요.
        <br />
        결제하면 <Link href="/terms" target="_blank" className="underline underline-offset-4">이용약관</Link>과{" "}
        <Link href="/refund" target="_blank" className="underline underline-offset-4">환불 정책</Link>에 동의하는 것으로 봐요.
      </p>
      <Link href={resultPath(id, token)} className="text-center text-sm text-muted-foreground underline underline-offset-4">결과로 돌아가기</Link>
    </section>
  );
}
