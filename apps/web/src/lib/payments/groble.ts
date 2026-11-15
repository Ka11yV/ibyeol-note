/**
 * 그로블 결제 연동 (https://www.groble.im/help/guides/webhook, /webhook-events, /payment-window).
 *
 * 흐름: 우리 주문 ID를 결제창 링크의 ?ref= 로 붙임 → 결제 완료 웹훅의 data.object.sellerReference 로 돌아옴
 *       → 서명 검증 후 그 주문의 분석을 결제 완료로. 환불 웹훅에는 sellerReference가 없어 merchantUid로 주문을 찾는다.
 * 그로블은 통신판매중개자이고 판매자는 운영자다 (정책 문서 참고).
 * 웹훅 본문에는 구매자 이름·이메일·전화번호가 들어 있다 → 저장하지도, 로그에 남기지도 않는다.
 */
import { createHmac, timingSafeEqual } from "node:crypto";
import { z } from "zod";

export class GrobleConfigError extends Error {
  constructor(message: string) { super(message); this.name = "GrobleConfigError"; }
}

type Env = Record<string, string | undefined>;

/** 결제창 링크용 상품 ID (https://groble.im/payment/{id}) */
export function readGrobleProductId(env: Env = process.env): string {
  const id = env.GROBLE_PRODUCT_ID?.trim();
  if (!id || !/^[A-Za-z0-9_-]{1,128}$/.test(id)) throw new GrobleConfigError("GROBLE_PRODUCT_ID 가 비었거나 형식이 맞지 않아요.");
  return id;
}

/** 웹훅의 content.id 로 오는 상품 ID. 결제창 링크의 ID와 다르면 GROBLE_CONTENT_ID 로 따로 지정한다 */
export function readGrobleContentId(env: Env = process.env): string {
  return env.GROBLE_CONTENT_ID?.trim() || readGrobleProductId(env);
}

/** 타로 깊은 풀이 상품 (설정하지 않으면 타로 결제는 '곧 열려요'로 보인다) */
export function readGrobleTarotProductId(env: Env = process.env): string | null {
  const id = env.GROBLE_TAROT_PRODUCT_ID?.trim();
  return id && /^[A-Za-z0-9_-]{1,128}$/.test(id) ? id : null;
}

/** 웹훅에서 받아 줄 우리 상품 ID들 (상세 리포트 + 있으면 타로) */
export function readGrobleContentIds(env: Env = process.env): string[] {
  const tarot = env.GROBLE_TAROT_CONTENT_ID?.trim() || readGrobleTarotProductId(env);
  return [readGrobleContentId(env), ...(tarot ? [tarot] : [])];
}

export function readGrobleWebhookSecret(env: Env = process.env): string {
  const s = env.GROBLE_WEBHOOK_SECRET?.trim();
  if (!s) throw new GrobleConfigError("GROBLE_WEBHOOK_SECRET 이 비어 있어요.");
  return s;
}

/** 결제창 링크. ref에는 추측할 수 없는 우리 주문 ID(UUID)만 넣는다 (구매자가 볼 수 있음, 개인정보 금지) */
export function grobleCheckoutUrl(productId: string, orderId: string): string {
  return `https://groble.im/payment/${encodeURIComponent(productId)}?ref=${encodeURIComponent(orderId)}`;
}

// ───────── 서명 ─────────

export const SIGNATURE_TOLERANCE_SEC = 300;

export type SignatureCheck = { ok: true } | { ok: false; reason: "missing" | "malformed" | "expired" | "mismatch" };

const hexEqual = (a: string, b: string) => {
  const x = Buffer.from(a, "utf8"), y = Buffer.from(b, "utf8");
  return x.length === y.length && timingSafeEqual(x, y);
};

/** signature = HEX(HMAC-SHA256(secret, "{timestamp}.{raw_body}")), timestamp ±5분. 키 교체 중에는 이전 서명도 인정 */
export function verifyGrobleSignature(
  rawBody: string,
  headers: { signature: string | null; previous: string | null; timestamp: string | null },
  secret: string,
  nowSec = Math.floor(Date.now() / 1000),
): SignatureCheck {
  const { signature, previous, timestamp } = headers;
  if (!signature || !timestamp) return { ok: false, reason: "missing" };
  if (!/^\d{9,11}$/.test(timestamp)) return { ok: false, reason: "malformed" };
  if (Math.abs(nowSec - Number(timestamp)) > SIGNATURE_TOLERANCE_SEC) return { ok: false, reason: "expired" };
  const expected = createHmac("sha256", secret).update(`${timestamp}.${rawBody}`).digest("hex");
  const candidates = [signature, previous].filter((s): s is string => !!s).map((s) => s.trim().toLowerCase());
  return candidates.some((s) => hexEqual(s, expected)) ? { ok: true } : { ok: false, reason: "mismatch" };
}

// ───────── 이벤트 판단 ─────────

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const Completed = z.object({
  type: z.literal("payment.completed"),
  data: z.object({
    object: z.object({
      merchantUid: z.string().min(1).max(128),
      sellerReference: z.string().optional(),
      content: z.object({ id: z.string() }),
      options: z.array(z.object({ quantity: z.number() })),
      pricing: z.object({ currency: z.string(), finalAmount: z.number() }),
    }),
  }),
});

const Refunded = z.object({
  type: z.literal("payment.refunded"),
  data: z.object({
    object: z.object({
      merchantUid: z.string().min(1).max(128),
      content: z.object({ id: z.string() }),
      refund: z.object({ amount: z.number(), partialRefund: z.boolean() }),
    }),
  }),
});

export type GrobleDecision =
  | { action: "mark_paid"; orderId: string; merchantUid: string; amount: number; contentId: string }
  | { action: "refund"; merchantUid: string; amount: number; partial: boolean }
  | { action: "ignore"; reason: string };

/**
 * 받은 이벤트로 무엇을 할지. 우리 상품이 아니거나(다른 상품 판매), 테스트 발송(ref가 우리 형식이 아님) 등은 무시.
 * 무시도 2xx로 응답해야 그로블이 재전송하지 않는다.
 */
export function decideGrobleEvent(body: unknown, contentIds: string | string[]): GrobleDecision {
  const ours = new Set(Array.isArray(contentIds) ? contentIds : [contentIds]);
  const type = (body as { type?: unknown } | null)?.type;
  if (type === "payment.completed") {
    const p = Completed.safeParse(body);
    if (!p.success) return { action: "ignore", reason: "malformed" };
    const o = p.data.data.object;
    if (!ours.has(o.content.id)) return { action: "ignore", reason: "other_content" };
    if (!o.sellerReference || !UUID.test(o.sellerReference)) return { action: "ignore", reason: "no_reference" };
    // 0원은 판매자가 만든 100% 할인 쿠폰으로만 생긴다 (체험단·홍보용) → 반영한다
    if (o.pricing.currency !== "KRW" || !Number.isSafeInteger(o.pricing.finalAmount) || o.pricing.finalAmount < 0) {
      return { action: "ignore", reason: "amount" };
    }
    const qty = o.options.reduce((n, x) => n + x.quantity, 0);
    if (qty !== 1) return { action: "ignore", reason: "quantity" };
    return { action: "mark_paid", orderId: o.sellerReference.toLowerCase(), merchantUid: o.merchantUid, amount: o.pricing.finalAmount, contentId: o.content.id };
  }
  if (type === "payment.refunded") {
    const p = Refunded.safeParse(body);
    if (!p.success) return { action: "ignore", reason: "malformed" };
    const o = p.data.data.object;
    if (!ours.has(o.content.id)) return { action: "ignore", reason: "other_content" };
    return { action: "refund", merchantUid: o.merchantUid, amount: o.refund.amount, partial: o.refund.partialRefund };
  }
  // payment.cancel_requested 는 '요청'일 뿐이라 상태를 바꾸지 않는다 (운영자가 그로블에서 처리)
  return { action: "ignore", reason: typeof type === "string" ? `event:${type}` : "not_event" };
}
