import "server-only";
import type { PaymentDecision } from "../payments/paddle-webhook";
import { DELETED, getAnalysisView } from "./analyses";
import { trackFunnel } from "./funnel";
import { db } from "./supabase";

export type CreateOrderResult =
  | { ok: true; orderId: string }
  | { ok: false; error: "not_found" | "not_ready" | "already_paid" };

/**
 * 결제 시작 시 주문 행을 만든다. 토큰이 맞고, 분석이 끝났고, 아직 결제 전이어야 한다.
 * 주문 ID는 Paddle custom_data 로 넘어갔다가 웹훅에서 돌아온다.
 */
export async function createOrder(analysisId: string, token: string | null): Promise<CreateOrderResult> {
  const view = await getAnalysisView(analysisId, token);
  if (!view) return { ok: false, error: "not_found" };
  if (view.status !== "ready") return { ok: false, error: "not_ready" };
  if (view.isPaid) return { ok: false, error: "already_paid" };

  const expected = Number(process.env.REPORT_PRICE_KRW);
  const { data, error } = await db()
    .from("orders")
    .insert({ analysis_id: analysisId, amount: Number.isSafeInteger(expected) && expected > 0 ? expected : 9900, currency: "KRW" })
    .select("id")
    .single();
  if (error || !data) throw new Error(`order insert failed: ${error?.code ?? "unknown"}`);
  await trackFunnel(analysisId, "checkout_opened");
  return { ok: true, orderId: data.id as string };
}

export type ApplyResult = "paid" | "already_paid" | "order_not_found" | "analysis_mismatch";

/**
 * 서명 검증된 결제 완료 웹훅 반영. 여러 번 와도 결과가 같다(멱등).
 * 분석을 먼저 결제 완료로 바꾸고 주문을 나중에 닫는다 — 중간에 실패해도 Paddle 재전송으로 끝까지 반영된다.
 */
export async function applyPayment(d: Extract<PaymentDecision, { action: "mark_paid" }>): Promise<ApplyResult> {
  const { data: order, error } = await db()
    .from("orders")
    .select("id, analysis_id, status, paddle_transaction_id")
    .eq("id", d.orderId)
    .maybeSingle();
  if (error) throw new Error(`order select failed: ${error.code}`);
  if (!order) return "order_not_found";
  if (order.analysis_id !== d.analysisId) return "analysis_mismatch";
  if (order.status === "paid") return "already_paid";

  const { error: aErr } = await db()
    .from("analyses")
    .update({ is_paid: true })
    .eq("id", d.analysisId)
    .neq("token_hash", DELETED);   // 이미 삭제한 분석은 다시 열지 않는다 (주문 기록만 남긴다)
  if (aErr) throw new Error(`analysis update failed: ${aErr.code}`);

  const { error: oErr } = await db()
    .from("orders")
    .update({
      status: "paid", paddle_transaction_id: d.transactionId, amount: d.amount, currency: d.currency,
      paid_at: new Date().toISOString(),
    })
    .eq("id", d.orderId)
    .neq("status", "paid");
  // 같은 거래가 다른 주문에 이미 붙어 있으면(unique 위반) 중복 처리로 본다
  if (oErr && oErr.code !== "23505") throw new Error(`order update failed: ${oErr.code}`);
  await trackFunnel(d.analysisId, "paid");
  return oErr ? "already_paid" : "paid";
}
