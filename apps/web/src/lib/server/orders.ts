import "server-only";
import type { GrobleDecision } from "../payments/groble";
import { DELETED, getAnalysisView } from "./analyses";
import { trackFunnel } from "./funnel";
import { db } from "./supabase";

export type CreateOrderResult =
  | { ok: true; orderId: string }
  | { ok: false; error: "not_found" | "not_ready" | "already_paid" };

/**
 * 결제 시작 시 주문 행을 만든다. 토큰이 맞고, 분석이 끝났고, 아직 결제 전이어야 한다.
 * 주문 ID는 그로블 결제창 링크의 ?ref= 로 넘어갔다가 웹훅의 sellerReference 로 돌아온다.
 */

/** 주문 한 줄 넣기. 운영자 브라우저면 테스트로 표시(매출에서 뺀다). 0015 실행 전이라 칸이 없으면 표시 없이 넣는다 */
async function insertOrder(row: Record<string, unknown>, isTest: boolean) {
  const first = await db().from("orders").insert(isTest ? { ...row, is_test: true } : row).select("id").single();
  if (first.error && isTest && /is_test|column/i.test(first.error.message ?? "")) return db().from("orders").insert(row).select("id").single();
  return first;
}

export async function createOrder(analysisId: string, token: string | null, isTest = false): Promise<CreateOrderResult> {
  const view = await getAnalysisView(analysisId, token);
  if (!view) return { ok: false, error: "not_found" };
  if (view.status !== "ready") return { ok: false, error: "not_ready" };
  if (view.isPaid) return { ok: false, error: "already_paid" };

  const expected = Number(process.env.REPORT_PRICE_KRW);
  const { data, error } = await insertOrder({ analysis_id: analysisId, amount: Number.isSafeInteger(expected) && expected > 0 ? expected : 9900, currency: "KRW" }, isTest);
  if (error || !data) throw new Error(`order insert failed: ${error?.code ?? "unknown"}`);
  await trackFunnel(analysisId, "checkout_opened");
  return { ok: true, orderId: data.id as string };
}

export type ApplyResult = "paid" | "already_paid" | "order_not_found" | "product_mismatch";

/**
 * 서명 검증된 결제 완료 웹훅 반영. 여러 번 와도 결과가 같다(멱등).
 * 분석 ID는 웹훅이 아니라 우리 주문 행에서 가져온다 (ref는 구매자가 볼 수 있는 값이라 주문 ID만 싣는다).
 * 분석을 먼저 결제 완료로 바꾸고 주문을 나중에 닫는다 — 중간에 실패해도 그로블 재전송으로 끝까지 반영된다.
 */
export async function applyPayment(
  d: Extract<GrobleDecision, { action: "mark_paid" }>,
  products: { report: string; tarot: string | null },
): Promise<ApplyResult> {
  const { data: order, error } = await db()
    .from("orders")
    .select("id, analysis_id, tarot_reading_id, status")
    .eq("id", d.orderId)
    .maybeSingle();
  if (error) throw new Error(`order select failed: ${error.code}`);
  if (!order) return "order_not_found";
  if (order.status === "paid") return "already_paid";
  // 결제한 상품과 주문의 종류가 같아야 한다 (싼 타로 결제창에 리포트 주문 번호를 붙여 리포트를 여는 것을 막는다)
  const expected = order.tarot_reading_id ? products.tarot : products.report;
  if (!expected || d.contentId !== expected) return "product_mismatch";

  // 분석이 이미 지워졌으면(analysis_id = null) 주문 기록만 남긴다
  if (order.analysis_id) {
    const { error: aErr } = await db()
      .from("analyses")
      .update({ is_paid: true })
      .eq("id", order.analysis_id)
      .neq("token_hash", DELETED);   // 이미 삭제한 분석은 다시 열지 않는다
    if (aErr) throw new Error(`analysis update failed: ${aErr.code}`);
  }

  if (order.tarot_reading_id) {
    const { error: tErr } = await db().from("tarot_readings").update({ is_paid: true }).eq("id", order.tarot_reading_id);
    if (tErr) throw new Error(`tarot update failed: ${tErr.code}`);
  }

  // amount 는 정가 그대로, 실제 낸 돈(쿠폰 적용 후, 0원 포함)은 paid_amount 에. 매출은 paid_amount 로 센다
  const patch = { status: "paid", provider_payment_id: d.merchantUid, currency: "KRW", paid_at: new Date().toISOString() };
  let { error: oErr } = await db().from("orders").update({ ...patch, paid_amount: Math.max(0, Math.round(d.amount)) })
    .eq("id", d.orderId).neq("status", "paid");
  // 0019 실행 전이라 칸이 없으면 예전처럼 (0원이면 정가 유지)
  if (oErr && /paid_amount/.test(oErr.message ?? "")) {
    ({ error: oErr } = await db().from("orders").update({ ...patch, ...(d.amount > 0 ? { amount: d.amount } : {}) })
      .eq("id", d.orderId).neq("status", "paid"));
  }
  // 같은 결제가 다른 주문에 이미 붙어 있으면(unique 위반) 중복 처리로 본다
  if (oErr && oErr.code !== "23505") throw new Error(`order update failed: ${oErr.code}`);
  if (order.analysis_id) await trackFunnel(order.analysis_id, "paid");
  return oErr ? "already_paid" : "paid";
}

export type RefundResult = "relocked" | "partial_recorded" | "order_not_found" | "not_paid";

/**
 * 환불 완료 웹훅. 전액 환불이면 주문을 refunded로 바꾸고 상세 리포트를 다시 잠근다 (리포트 내용은 그대로 둔다).
 * 부분 환불은 상태를 바꾸지 않는다 (단건 상품이라 실제로는 생기지 않을 것).
 */
export async function applyRefund(d: Extract<GrobleDecision, { action: "refund" }>): Promise<RefundResult> {
  const { data: order, error } = await db()
    .from("orders")
    .select("id, analysis_id, tarot_reading_id, status")
    .eq("provider_payment_id", d.merchantUid)
    .maybeSingle();
  if (error) throw new Error(`order select failed: ${error.code}`);
  if (!order) return "order_not_found";
  if (order.status !== "paid" && order.status !== "refunded") return "not_paid";
  if (d.partial) return "partial_recorded";

  const { error: oErr } = await db().from("orders").update({ status: "refunded" }).eq("id", order.id);
  if (oErr) throw new Error(`order update failed: ${oErr.code}`);
  if (order.analysis_id) {
    const { error: aErr } = await db().from("analyses").update({ is_paid: false }).eq("id", order.analysis_id);
    if (aErr) throw new Error(`analysis update failed: ${aErr.code}`);
  }
  if (order.tarot_reading_id) {
    const { error: tErr } = await db().from("tarot_readings").update({ is_paid: false }).eq("id", order.tarot_reading_id);
    if (tErr) throw new Error(`tarot update failed: ${tErr.code}`);
  }
  return "relocked";
}

export type CreateTarotOrderResult = { ok: true; orderId: string } | { ok: false; error: "not_found" | "already_paid" };

/** 타로 깊은 풀이 주문 */
export async function createTarotOrder(readingId: string, token: string | null, isTest = false): Promise<CreateTarotOrderResult> {
  const { getTarot } = await import("./tarot");
  const view = await getTarot(readingId, token);
  if (!view) return { ok: false, error: "not_found" };
  if (view.isPaid) return { ok: false, error: "already_paid" };
  const expected = Number(process.env.TAROT_PRICE_KRW);
  const { data, error } = await insertOrder({ tarot_reading_id: readingId, amount: Number.isSafeInteger(expected) && expected > 0 ? expected : 2900, currency: "KRW" }, isTest);
  if (error || !data) throw new Error(`tarot order insert failed: ${error?.code ?? "unknown"}`);
  return { ok: true, orderId: data.id as string };
}
