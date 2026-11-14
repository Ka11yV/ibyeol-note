/**
 * Paddle 웹훅 — 서명 검증과 결제 판정 (순수 함수, 테스트 대상).
 * 결제 완료는 브라우저가 아니라 이 서명된 웹훅으로만 인정한다.
 *
 * 서명 헤더: `Paddle-Signature: ts=1700000000;h1=<hex>` (비밀값 교체 중이면 h1이 여러 개)
 * 서명 대상: `${ts}:${원본 본문}` 을 웹훅 비밀값으로 HMAC-SHA256
 */
import { createHmac, timingSafeEqual } from "node:crypto";
import { z } from "zod";

/** 재전송 공격 방지용 허용 시각 차이 (초) */
export const SIGNATURE_TOLERANCE_SEC = 300;

export type SignatureResult = { ok: true } | { ok: false; reason: "missing" | "malformed" | "expired" | "mismatch" };

export function verifyPaddleSignature(
  rawBody: string,
  header: string | null,
  secret: string,
  nowSec: number = Math.floor(Date.now() / 1000),
): SignatureResult {
  if (!header) return { ok: false, reason: "missing" };
  let ts: string | null = null;
  const h1: string[] = [];
  for (const part of header.split(";")) {
    const [k, v] = part.split("=", 2).map((s) => s?.trim());
    if (k === "ts" && v) ts = v;
    else if (k === "h1" && v) h1.push(v);
  }
  if (!ts || !/^\d{1,12}$/.test(ts) || h1.length === 0) return { ok: false, reason: "malformed" };
  if (Math.abs(nowSec - Number(ts)) > SIGNATURE_TOLERANCE_SEC) return { ok: false, reason: "expired" };

  const expected = createHmac("sha256", secret).update(`${ts}:${rawBody}`).digest();
  const matched = h1.some((sig) => {
    if (!/^[0-9a-f]{64}$/i.test(sig)) return false;
    return timingSafeEqual(Buffer.from(sig, "hex"), expected);
  });
  return matched ? { ok: true } : { ok: false, reason: "mismatch" };
}

/** 필요한 필드만 본다. 나머지(고객 정보 등)는 읽지도 저장하지도 않는다 */
const TransactionEvent = z.object({
  event_id: z.string(),
  event_type: z.string(),
  data: z.object({
    id: z.string().regex(/^txn_[a-z0-9]+$/),
    status: z.string(),
    currency_code: z.string().regex(/^[A-Z]{3}$/),
    custom_data: z.record(z.string(), z.unknown()).nullable().optional(),
    items: z.array(z.object({
      price: z.object({ id: z.string() }).nullable().optional(),
      price_id: z.string().optional(),
      quantity: z.number(),
    })),
    details: z.object({
      totals: z.object({ grand_total: z.string().regex(/^\d+$/) }),
    }),
  }),
});

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export type PaymentDecision =
  | { action: "ignore"; reason: string }
  | {
      action: "mark_paid";
      orderId: string;
      analysisId: string;
      transactionId: string;
      amount: number;        // 통화 최소 단위 (KRW는 원)
      currency: string;
    };

/**
 * 웹훅 본문(서명 검증 후)을 보고 결제 완료로 처리할지 정한다.
 * - transaction.completed 만 인정한다 (paid 뒤 Paddle 처리까지 끝난 상태)
 * - 우리가 정한 가격(priceId) 1개만 담긴 거래여야 한다 → 금액은 Paddle 가격이 보장
 * - custom_data에 우리 주문 ID와 분석 ID가 있어야 한다
 */
export function decidePayment(body: unknown, expectedPriceId: string): PaymentDecision {
  const parsed = TransactionEvent.safeParse(body);
  if (!parsed.success) return { action: "ignore", reason: "not_transaction_event" };
  const { event_type, data } = parsed.data;
  if (event_type !== "transaction.completed") return { action: "ignore", reason: `event:${event_type}` };
  if (data.status !== "completed") return { action: "ignore", reason: `status:${data.status}` };

  if (data.items.length !== 1) return { action: "ignore", reason: "item_count" };
  const item = data.items[0];
  const priceId = item.price?.id ?? item.price_id;
  if (priceId !== expectedPriceId) return { action: "ignore", reason: "price_mismatch" };
  if (item.quantity !== 1) return { action: "ignore", reason: "quantity" };

  const amount = Number(data.details.totals.grand_total);
  if (!Number.isSafeInteger(amount) || amount <= 0) return { action: "ignore", reason: "amount" };

  const orderId = data.custom_data?.order_id;
  const analysisId = data.custom_data?.analysis_id;
  if (typeof orderId !== "string" || !UUID.test(orderId)) return { action: "ignore", reason: "no_order_id" };
  if (typeof analysisId !== "string" || !UUID.test(analysisId)) return { action: "ignore", reason: "no_analysis_id" };

  return { action: "mark_paid", orderId, analysisId, transactionId: data.id, amount, currency: data.currency_code };
}
