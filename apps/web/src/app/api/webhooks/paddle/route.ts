import { NextResponse, type NextRequest } from "next/server";
import { readPriceId, readWebhookSecret } from "@/lib/payments/paddle-config";
import { decidePayment, verifyPaddleSignature } from "@/lib/payments/paddle-webhook";
import { applyPayment } from "@/lib/server/orders";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_BODY_BYTES = 256_000;

/**
 * POST /api/webhooks/paddle — Paddle 이 보내는 결제 알림.
 * 서명이 맞을 때만 처리한다. 2xx 를 돌려주지 않으면 Paddle 이 다시 보낸다.
 * 로그에는 이벤트 종류·ID·판정 결과만 남기고 고객 정보는 남기지 않는다.
 */
export async function POST(request: NextRequest) {
  let secret: string, priceId: string;
  try {
    secret = readWebhookSecret();
    priceId = readPriceId();
  } catch (e) {
    console.error("[paddle-webhook] 설정 누락", { message: (e as Error).message });
    return NextResponse.json({ error: "not_configured" }, { status: 500 });
  }

  const raw = await request.text();   // 서명은 원본 본문 그대로 검증해야 한다
  if (raw.length > MAX_BODY_BYTES) return NextResponse.json({ error: "too_large" }, { status: 413 });

  const sig = verifyPaddleSignature(raw, request.headers.get("paddle-signature"), secret);
  if (!sig.ok) {
    console.warn("[paddle-webhook] 서명 거부", { reason: sig.reason });
    return NextResponse.json({ error: "invalid_signature" }, { status: 401 });
  }

  let body: { event_id?: unknown; event_type?: unknown };
  try {
    body = JSON.parse(raw);
  } catch {
    return NextResponse.json({ error: "invalid_json" }, { status: 400 });
  }
  const meta = { eventId: String(body.event_id ?? ""), type: String(body.event_type ?? "") };

  const decision = decidePayment(body, priceId);
  if (decision.action === "ignore") {
    if (meta.type === "transaction.completed") console.warn("[paddle-webhook] 결제 이벤트 무시", { ...meta, reason: decision.reason });
    return NextResponse.json({ ok: true, ignored: decision.reason });
  }

  try {
    const result = await applyPayment(decision);
    console.info("[paddle-webhook] 처리", { ...meta, orderId: decision.orderId, transactionId: decision.transactionId, result });
    return NextResponse.json({ ok: true, result });
  } catch (e) {
    console.error("[paddle-webhook] DB 반영 실패", { ...meta, message: (e as Error)?.message });
    return NextResponse.json({ error: "server_error" }, { status: 500 });   // Paddle 이 재전송한다
  }
}
