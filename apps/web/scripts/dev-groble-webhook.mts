/**
 * 개발 전용: 그로블 결제 완료(또는 환불) 웹훅을 서명해서 보낸다. 실제 결제 없이 결제 흐름을 확인할 때.
 * 사용법: pnpm dev:groble-webhook <base> <주문ID> [--refund <merchantUid>]
 *   서버와 같은 GROBLE_WEBHOOK_SECRET, GROBLE_PRODUCT_ID(또는 GROBLE_CONTENT_ID)를 쓴다 (.env.local)
 */
import { createHmac, randomUUID } from "node:crypto";

if (process.env.NODE_ENV === "production" || process.env.VERCEL_ENV === "production") {
  console.error("운영 환경에서는 실행할 수 없어요."); process.exit(1);
}
const [base, orderId, flag, refundUid] = process.argv.slice(2);
const secret = process.env.GROBLE_WEBHOOK_SECRET;
const contentId = process.env.GROBLE_CONTENT_ID || process.env.GROBLE_PRODUCT_ID;
if (!base || !orderId || !secret || !contentId) {
  console.error("사용법: pnpm dev:groble-webhook <base> <주문ID> [--refund <merchantUid>]  (GROBLE_WEBHOOK_SECRET, GROBLE_PRODUCT_ID 필요)");
  process.exit(1);
}
const price = Number(process.env.REPORT_PRICE_KRW ?? 9900);
const merchantUid = flag === "--refund" ? refundUid : `dev_${randomUUID().slice(0, 8)}`;
const object = flag === "--refund"
  ? { merchantUid, content: { id: contentId }, options: [{ quantity: 1 }], pricing: { currency: "KRW", finalAmount: price },
      refund: { amount: price, currency: "KRW", partialRefund: false, cancelledBy: "SELLER", refundedAt: new Date().toISOString() } }
  : { merchantUid, sellerReference: orderId, content: { id: contentId, type: "SERVICE" }, options: [{ quantity: 1 }],
      pricing: { currency: "KRW", originalAmount: price, finalAmount: price }, payment: { purchasedAt: new Date().toISOString() } };
const body = JSON.stringify({
  id: `evt_dev_${randomUUID()}`, type: flag === "--refund" ? "payment.refunded" : "payment.completed",
  version: "2026-04-30", occurredAt: new Date().toISOString(), data: { object },
});
const ts = String(Math.floor(Date.now() / 1000));
const res = await fetch(`${base}/api/webhooks/groble`, {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    "X-Groble-Timestamp": ts,
    "X-Groble-Signature": createHmac("sha256", secret).update(`${ts}.${body}`).digest("hex"),
    "X-Groble-Idempotency-Key": randomUUID(),
  },
  body,
});
console.log(res.status, await res.text(), flag === "--refund" ? "" : `merchantUid=${merchantUid}`);
