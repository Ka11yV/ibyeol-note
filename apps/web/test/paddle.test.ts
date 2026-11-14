import { createHmac } from "node:crypto";
import { describe, expect, it } from "vitest";
import {
  countryFromHeaders, PaddleConfigError, readPaddleClientConfig, readPaddleEnvironment,
} from "../src/lib/payments/paddle-config";
import { decidePayment, verifyPaddleSignature } from "../src/lib/payments/paddle-webhook";

const SECRET = "pdl_ntfset_test_secret";
const NOW = 1_800_000_000;
const sign = (body: string, ts = NOW, secret = SECRET) =>
  `ts=${ts};h1=${createHmac("sha256", secret).update(`${ts}:${body}`).digest("hex")}`;

describe("verifyPaddleSignature", () => {
  const body = '{"event_type":"transaction.completed"}';
  it("올바른 서명", () => {
    expect(verifyPaddleSignature(body, sign(body), SECRET, NOW)).toEqual({ ok: true });
  });
  it("본문이 한 글자라도 다르면 거부", () => {
    expect(verifyPaddleSignature(body + " ", sign(body), SECRET, NOW)).toMatchObject({ reason: "mismatch" });
  });
  it("다른 비밀값으로 서명하면 거부", () => {
    expect(verifyPaddleSignature(body, sign(body, NOW, "other"), SECRET, NOW)).toMatchObject({ reason: "mismatch" });
  });
  it("5분 넘게 지난 서명은 거부 (재전송 공격)", () => {
    expect(verifyPaddleSignature(body, sign(body, NOW - 301), SECRET, NOW)).toMatchObject({ reason: "expired" });
  });
  it("헤더 없음·형식 오류", () => {
    expect(verifyPaddleSignature(body, null, SECRET, NOW)).toMatchObject({ reason: "missing" });
    expect(verifyPaddleSignature(body, "garbage", SECRET, NOW)).toMatchObject({ reason: "malformed" });
    expect(verifyPaddleSignature(body, `ts=${NOW};h1=zz`, SECRET, NOW)).toMatchObject({ reason: "mismatch" });
  });
  it("비밀값 교체 중 h1 여러 개 중 하나만 맞아도 통과", () => {
    const good = sign(body).split(";")[1];
    expect(verifyPaddleSignature(body, `ts=${NOW};h1=${"0".repeat(64)};${good}`, SECRET, NOW)).toEqual({ ok: true });
  });
});

const ORDER = "11111111-1111-4111-8111-111111111111";
const ANALYSIS = "22222222-2222-4222-8222-222222222222";
const PRICE = "pri_01abc";
const event = (over: Record<string, unknown> = {}, data: Record<string, unknown> = {}) => ({
  event_id: "evt_01", event_type: "transaction.completed", ...over,
  data: {
    id: "txn_01xyz", status: "completed", currency_code: "KRW",
    custom_data: { order_id: ORDER, analysis_id: ANALYSIS },
    items: [{ price: { id: PRICE }, quantity: 1 }],
    details: { totals: { grand_total: "9900" } },
    ...data,
  },
});

describe("decidePayment", () => {
  it("정상 결제 완료", () => {
    expect(decidePayment(event(), PRICE)).toEqual({
      action: "mark_paid", orderId: ORDER, analysisId: ANALYSIS, transactionId: "txn_01xyz", amount: 9900, currency: "KRW",
    });
  });
  it("completed 이외 이벤트는 무시", () => {
    expect(decidePayment(event({ event_type: "transaction.paid" }), PRICE)).toMatchObject({ action: "ignore" });
    expect(decidePayment(event({}, { status: "paid" }), PRICE)).toMatchObject({ action: "ignore" });
  });
  it("다른 가격이면 무시 (금액 위조 방지)", () => {
    expect(decidePayment(event({}, { items: [{ price: { id: "pri_cheap" }, quantity: 1 }] }), PRICE))
      .toMatchObject({ action: "ignore", reason: "price_mismatch" });
  });
  it("수량·품목 수가 다르면 무시", () => {
    expect(decidePayment(event({}, { items: [{ price: { id: PRICE }, quantity: 2 }] }), PRICE)).toMatchObject({ reason: "quantity" });
    expect(decidePayment(event({}, { items: [] }), PRICE)).toMatchObject({ reason: "item_count" });
  });
  it("금액 0원은 무시", () => {
    expect(decidePayment(event({}, { details: { totals: { grand_total: "0" } } }), PRICE)).toMatchObject({ reason: "amount" });
  });
  it("주문·분석 ID가 없거나 형식이 틀리면 무시", () => {
    expect(decidePayment(event({}, { custom_data: null }), PRICE)).toMatchObject({ reason: "no_order_id" });
    expect(decidePayment(event({}, { custom_data: { order_id: ORDER, analysis_id: "x" } }), PRICE)).toMatchObject({ reason: "no_analysis_id" });
  });
  it("형식이 다른 본문은 무시", () => {
    expect(decidePayment({ hello: 1 }, PRICE)).toMatchObject({ reason: "not_transaction_event" });
  });
});

describe("paddle config", () => {
  const ok = { NEXT_PUBLIC_PADDLE_ENV: "sandbox", NEXT_PUBLIC_PADDLE_CLIENT_TOKEN: "test_abc", PADDLE_PRICE_ID: "pri_01abc" };
  it("환경이 비어 있으면 에러 (기본값 없음)", () => {
    expect(() => readPaddleEnvironment({})).toThrow(PaddleConfigError);
    expect(() => readPaddleEnvironment({ NEXT_PUBLIC_PADDLE_ENV: "prod" })).toThrow(PaddleConfigError);
  });
  it("정상 설정", () => {
    expect(readPaddleClientConfig(ok)).toEqual({ environment: "sandbox", clientToken: "test_abc", priceId: "pri_01abc" });
  });
  it("sandbox 환경에 live 토큰이면 에러", () => {
    expect(() => readPaddleClientConfig({ ...ok, NEXT_PUBLIC_PADDLE_CLIENT_TOKEN: "live_abc" })).toThrow(/test_/);
    expect(() => readPaddleClientConfig({ ...ok, NEXT_PUBLIC_PADDLE_ENV: "production" })).toThrow(/live_/);
  });
  it("가격 ID 누락·형식 오류", () => {
    expect(() => readPaddleClientConfig({ ...ok, PADDLE_PRICE_ID: "" })).toThrow(PaddleConfigError);
    expect(() => readPaddleClientConfig({ ...ok, PADDLE_PRICE_ID: "9900" })).toThrow(PaddleConfigError);
  });
  it("국가 헤더: 있으면 대문자 2글자, 없거나 이상하면 undefined", () => {
    const h = (v: string | null) => ({ get: () => v });
    expect(countryFromHeaders(h("kr"))).toBe("KR");
    expect(countryFromHeaders(h(null))).toBeUndefined();
    expect(countryFromHeaders(h("XX"))).toBeUndefined();
    expect(countryFromHeaders(h("OTHERS"))).toBeUndefined();
  });
});
