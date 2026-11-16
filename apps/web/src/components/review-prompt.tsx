"use client";

import { useEffect, useState } from "react";
import { Check, Copy, Heart } from "lucide-react";
import Link from "next/link";
import { maskText } from "@reconnect/analyzer";
import { Button } from "@/components/ui/button";
import { MIN_REVIEW_CHARS, reviewQuality } from "@/lib/review-quality";
import { cn } from "@/lib/utils";

const KEY = (kind: string, id: string) => `ibyeolnote:reviewed:${kind}:${id}`;

/**
 * 결과를 받은 뒤 짧은 후기. 이름·연락처는 받지 않고, 공개는 허락한 것만 나중에 골라 소개한다.
 * couponUntil이 있으면(리포트 후기 · 기간 중) 성의 있게 쓴 후기에 타로 무료 코드를 준다. 평가가 좋든 아쉽든 같은 기준.
 * 코드는 저장 직후 이 화면에만 보이고, 다시 볼 수 없다.
 */
export function ReviewPrompt({ kind, id, token, couponUntil }: { kind: "report" | "tarot"; id: string; token: string; couponUntil?: string | null }) {
  const [done, setDone] = useState(true);   // 저장소 확인 전에는 숨긴다
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [allowPublic, setAllowPublic] = useState(false);
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [coupon, setCoupon] = useState<{ code: string; untilLabel: string } | null>(null);
  const [copied, setCopied] = useState(false);
  const masked = comment.trim() ? maskText(comment.trim()).slice(0, 300) : "";
  const quality = reviewQuality(masked);

  useEffect(() => {
    try { setDone(!!localStorage.getItem(KEY(kind, id))); } catch { setDone(false); }
  }, [kind, id]);

  async function submit() {
    if (!rating || busy) return;
    setBusy(true);
    try {
      const res = await fetch("/api/reviews", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind, id, t: token, rating, comment: masked || undefined, allowPublic }),
      });
      if (res.ok) {
        const data = (await res.json().catch(() => null)) as { coupon?: { code: string; untilLabel: string } | null } | null;
        if (data?.coupon) setCoupon(data.coupon);
      }
      if (res.ok || res.status === 409) {
        try { localStorage.setItem(KEY(kind, id), "1"); } catch { /* 무시 */ }
        setSent(true);
      }
    } finally {
      setBusy(false);
    }
  }

  async function copy() {
    if (!coupon) return;
    try { await navigator.clipboard.writeText(coupon.code); setCopied(true); } catch { /* 길게 눌러 복사 */ }
  }

  if (sent && coupon) {
    return (
      <section className="flex flex-col gap-3 rounded-2xl bg-card p-5 ring-1 ring-border">
        <p className="text-[16px] leading-7">후기 감사해요 💌 타로 무료 코드예요.</p>
        <div className="flex items-center gap-2">
          <code className="flex-1 select-all rounded-xl bg-background px-4 py-3 font-mono text-[17px] tracking-wide ring-1 ring-border">{coupon.code}</code>
          <Button variant="outline" className="h-12 rounded-xl px-4" onClick={copy} aria-label="코드 복사">
            {copied ? <Check className="size-4" strokeWidth={1.5} /> : <Copy className="size-4" strokeWidth={1.5} />}
            {copied ? "복사됨" : "복사"}
          </Button>
        </div>
        <p className="text-sm leading-6 text-muted-foreground">
          {coupon.untilLabel}까지 · 한 사람당 한 번 쓸 수 있어요. 이 화면을 닫으면 다시 볼 수 없으니 지금 복사해 두세요.
          타로 결제 화면의 쿠폰 칸에 넣으면 돼요.
        </p>
        <Link href="/tarot" className="w-fit text-sm underline underline-offset-4">타로 보러 가기</Link>
      </section>
    );
  }
  if (sent) return <p className="rounded-xl bg-muted/70 p-4 text-center text-[15px]">고마워요. 남겨 주신 이야기는 더 좋은 노트를 만드는 데 쓸게요.</p>;
  if (done) return null;

  return (
    <section className="flex flex-col gap-3 rounded-2xl bg-card p-5 ring-1 ring-border">
      <span className="font-hand text-[22px] leading-none text-primary">한 줄 남기기</span>
      <h2 className="font-serif text-[20px] leading-snug">{kind === "report" ? "이 리포트가 도움이 됐나요?" : "오늘의 카드가 마음에 닿았나요?"}</h2>
      {couponUntil && (
        <p className="text-[15px] leading-7 text-secondary-foreground">
          솔직한 후기를 {MIN_REVIEW_CHARS}자 넘게 남겨 주시면 <b className="font-medium text-foreground">타로 무료 코드</b>를 드려요.
          아쉬웠던 점을 적어 주셔도 똑같이 드려요. ({couponUntil}까지)
        </p>
      )}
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
            placeholder={couponUntil ? "어떤 점이 좋았는지, 아쉬웠는지" : "어떤 점이 좋았는지, 아쉬웠는지 (선택)"}
            className="resize-none rounded-xl bg-background px-4 py-3 text-[15px] leading-7 ring-1 ring-border outline-none focus-visible:ring-2 focus-visible:ring-ring" />
          <label className="flex items-start gap-2 text-sm leading-6 text-secondary-foreground">
            <input type="checkbox" checked={allowPublic} onChange={(e) => setAllowPublic(e.target.checked)} className="mt-1.5 accent-[var(--primary)]" />
            익명 후기로 소개해도 괜찮아요 (이름이나 대화 내용은 싣지 않아요)
          </label>
          {couponUntil && (
            <p className={cn("text-sm leading-6", quality.ok ? "text-primary" : "text-muted-foreground")} aria-live="polite">
              {quality.ok
                ? "타로 무료 코드를 받을 수 있어요"
                : quality.reason === "short"
                  ? `${quality.count}/${MIN_REVIEW_CHARS}자 · ${MIN_REVIEW_CHARS}자가 넘으면 남긴 직후 코드를 보여 드려요`
                  : "같은 말이 반복되지 않게 조금만 더 적어 주세요"}
              {!quality.ok && <><br />이대로 남기면 후기만 저장되고 코드는 드리지 않아요. 후기는 한 번만 남길 수 있어요.</>}
            </p>
          )}
          <Button className="w-fit rounded-full px-6" disabled={busy} onClick={submit}>남기기</Button>
        </>
      )}
    </section>
  );
}
