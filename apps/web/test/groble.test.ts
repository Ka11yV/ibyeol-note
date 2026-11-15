import { createHmac } from "node:crypto";
import { describe, expect, it } from "vitest";
import {
  decideGrobleEvent, grobleCheckoutUrl, GrobleConfigError, readGrobleContentId, readGrobleProductId, verifyGrobleSignature,
} from "../src/lib/payments/groble";

const SECRET = "whsec_test";
const NOW = 1_800_000_000;
const sign = (body: string, ts = NOW, secret = SECRET) => createHmac("sha256", secret).update(`${ts}.${body}`).digest("hex");
const h = (signature: string | null, ts: string | null = String(NOW), previous: string | null = null) => ({ signature, previous, timestamp: ts });

describe("verifyGrobleSignature", () => {
  const body = '{"type":"payment.completed"}';
  it("올바른 서명", () => expect(verifyGrobleSignature(body, h(sign(body)), SECRET, NOW)).toEqual({ ok: true }));
  it("대문자 hex도 인정", () => expect(verifyGrobleSignature(body, h(sign(body).toUpperCase()), SECRET, NOW)).toEqual({ ok: true }));
  it("본문이 다르면 거부", () => expect(verifyGrobleSignature(body + " ", h(sign(body)), SECRET, NOW)).toMatchObject({ reason: "mismatch" }));
  it("다른 비밀값이면 거부", () => expect(verifyGrobleSignature(body, h(sign(body, NOW, "other")), SECRET, NOW)).toMatchObject({ reason: "mismatch" }));
  it("timestamp가 서명과 다르면 거부", () => {
    expect(verifyGrobleSignature(body, h(sign(body, NOW - 10), String(NOW)), SECRET, NOW)).toMatchObject({ reason: "mismatch" });
  });
  it("5분 넘게 차이 나면 거부 (재전송 공격)", () => {
    expect(verifyGrobleSignature(body, h(sign(body, NOW - 301), String(NOW - 301)), SECRET, NOW)).toMatchObject({ reason: "expired" });
  });
  it("헤더 없음·형식 오류", () => {
    expect(verifyGrobleSignature(body, h(null), SECRET, NOW)).toMatchObject({ reason: "missing" });
    expect(verifyGrobleSignature(body, h("abc", null), SECRET, NOW)).toMatchObject({ reason: "missing" });
    expect(verifyGrobleSignature(body, h("abc", "soon"), SECRET, NOW)).toMatchObject({ reason: "malformed" });
  });
  it("키 교체 중: 이전 키 서명(Previous)이 맞아도 통과", () => {
    expect(verifyGrobleSignature(body, h("0".repeat(64), String(NOW), sign(body)), SECRET, NOW)).toEqual({ ok: true });
  });
});

const ORDER = "11111111-1111-4111-8111-111111111111";
const CONTENT = "prod_abc";
const completed = (o: Record<string, unknown> = {}) => ({
  id: "evt_1", type: "payment.completed", version: "2026-04-30",
  data: { object: {
    merchantUid: "m_1", sellerReference: ORDER, buyer: { type: "GUEST", email: "x@y.z" },
    content: { id: CONTENT, title: "상세 리포트", type: "SERVICE" },
    options: [{ optionId: "o1", quantity: 1, subtotal: 9900 }],
    pricing: { currency: "KRW", originalAmount: 9900, finalAmount: 9900, couponDiscountAmount: 0 },
    ...o,
  } },
});

describe("decideGrobleEvent", () => {
  it("결제 완료 → 주문 ID(ref)로 결제 반영", () => {
    expect(decideGrobleEvent(completed(), CONTENT)).toEqual({ action: "mark_paid", orderId: ORDER, merchantUid: "m_1", amount: 9900, contentId: CONTENT });
  });
  it("다른 상품 결제는 무시", () => {
    expect(decideGrobleEvent(completed({ content: { id: "other" } }), CONTENT)).toMatchObject({ action: "ignore", reason: "other_content" });
  });
  it("ref가 없거나 우리 형식(UUID)이 아니면 무시 (그로블 테스트 발송 포함)", () => {
    expect(decideGrobleEvent(completed({ sellerReference: undefined }), CONTENT)).toMatchObject({ reason: "no_reference" });
    expect(decideGrobleEvent(completed({ sellerReference: "usr_sample_42" }), CONTENT)).toMatchObject({ reason: "no_reference" });
  });
  it("금액 0원·원화 아님·수량 2개는 무시", () => {
    // 100% 쿠폰(0원)은 반영, 음수는 거부
    expect(decideGrobleEvent(completed({ pricing: { currency: "KRW", finalAmount: 0 } }), CONTENT)).toMatchObject({ action: "mark_paid", amount: 0 });
    expect(decideGrobleEvent(completed({ pricing: { currency: "KRW", finalAmount: -1 } }), CONTENT)).toMatchObject({ reason: "amount" });
    expect(decideGrobleEvent(completed({ pricing: { currency: "USD", finalAmount: 9900 } }), CONTENT)).toMatchObject({ reason: "amount" });
    expect(decideGrobleEvent(completed({ options: [{ quantity: 2 }] }), CONTENT)).toMatchObject({ reason: "quantity" });
  });
  it("환불 완료 → merchantUid로 (ref 없음)", () => {
    const refunded = { id: "evt_2", type: "payment.refunded", data: { object: {
      merchantUid: "m_1", content: { id: CONTENT }, options: [], pricing: { currency: "KRW", finalAmount: 9900 },
      refund: { amount: 9900, currency: "KRW", partialRefund: false, cancelledBy: "BUYER", refundedAt: "2026-11-15T10:00:00+09:00" },
    } } };
    expect(decideGrobleEvent(refunded, CONTENT)).toEqual({ action: "refund", merchantUid: "m_1", amount: 9900, partial: false });
  });
  it("취소 요청·기타 이벤트·형식 오류는 무시", () => {
    expect(decideGrobleEvent({ type: "payment.cancel_requested", data: { object: {} } }, CONTENT)).toMatchObject({ reason: "event:payment.cancel_requested" });
    expect(decideGrobleEvent({ hello: 1 }, CONTENT)).toMatchObject({ reason: "not_event" });
    expect(decideGrobleEvent({ type: "payment.completed", data: {} }, CONTENT)).toMatchObject({ reason: "malformed" });
  });
});

describe("groble config", () => {
  it("상품 ID 필수·형식", () => {
    expect(() => readGrobleProductId({})).toThrow(GrobleConfigError);
    expect(() => readGrobleProductId({ GROBLE_PRODUCT_ID: "a/b" })).toThrow(GrobleConfigError);
    expect(readGrobleProductId({ GROBLE_PRODUCT_ID: "abc_123" })).toBe("abc_123");
  });
  it("content ID는 따로 없으면 상품 ID", () => {
    expect(readGrobleContentId({ GROBLE_PRODUCT_ID: "p1" })).toBe("p1");
    expect(readGrobleContentId({ GROBLE_PRODUCT_ID: "p1", GROBLE_CONTENT_ID: "c1" })).toBe("c1");
  });
  it("결제창 링크", () => {
    expect(grobleCheckoutUrl("p1", ORDER)).toBe(`https://groble.im/payment/p1?ref=${ORDER}`);
  });
});
