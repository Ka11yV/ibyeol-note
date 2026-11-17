import { NextResponse, type NextRequest } from "next/server";
import {
  decideGrobleEvent, readGrobleContentId, readGrobleContentIds, readGrobleTarotProductId, readGrobleWebhookSecret, verifyGrobleSignature,
} from "@/lib/payments/groble";
import { applyPayment, applyRefund } from "@/lib/server/orders";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_BODY_BYTES = 256_000;

/**
 * POST /api/webhooks/groble — 그로블 결제 알림 (결제 완료, 결제 취소 완료).
 * 응답 규칙(그로블): 2xx 성공 · 408/429/5xx 재시도(최대 7회, 약 44시간) · 400/401/403/404 최종 실패.
 * 본문에는 구매자 이름·이메일·전화번호가 있다 → 로그에는 이벤트 ID·종류·판정만 남긴다.
 */
export async function POST(request: NextRequest) {
  let secret: string, contentIds: string[];
  try {
    secret = readGrobleWebhookSecret();
    contentIds = readGrobleContentIds();
  } catch (e) {
    console.error("[groble-webhook] 설정 누락", { message: (e as Error).message });
    return NextResponse.json({ error: "not_configured" }, { status: 500 });   // 설정을 고치면 재전송으로 반영된다
  }

  const raw = await request.text();   // 서명은 원본 본문 그대로 검증해야 한다
  if (raw.length > MAX_BODY_BYTES) return NextResponse.json({ error: "too_large" }, { status: 400 });

  const sig = verifyGrobleSignature(raw, {
    signature: request.headers.get("x-groble-signature"),
    previous: request.headers.get("x-groble-signature-previous"),
    timestamp: request.headers.get("x-groble-timestamp"),
  }, secret);
  if (!sig.ok) {
    console.warn("[groble-webhook] 서명 거부", { reason: sig.reason });
    return NextResponse.json({ error: "invalid_signature" }, { status: 401 });
  }

  let body: { id?: unknown; type?: unknown };
  try {
    body = JSON.parse(raw);
  } catch {
    return NextResponse.json({ error: "invalid_json" }, { status: 400 });
  }
  const meta = { eventId: String(body.id ?? ""), type: String(body.type ?? "") };

  const decision = decideGrobleEvent(body, contentIds);
  try {
    if (decision.action === "mark_paid") {
      const tarot = process.env.GROBLE_TAROT_CONTENT_ID?.trim() || readGrobleTarotProductId();
      const result = await applyPayment(decision, { report: readGrobleContentId(), tarot });
      if (result === "product_mismatch") console.warn("[groble-webhook] 상품과 주문 종류가 달라 반영하지 않음 (환불 확인 필요)", { ...meta, orderId: decision.orderId, contentId: decision.contentId });
      console.info("[groble-webhook] 결제 반영", { ...meta, orderId: decision.orderId, paidAmount: decision.amount, result });
      return NextResponse.json({ ok: true, result });
    }
    if (decision.action === "refund") {
      const result = await applyRefund(decision);
      console.info("[groble-webhook] 환불 반영", { ...meta, result });
      return NextResponse.json({ ok: true, result });
    }
  } catch (e) {
    console.error("[groble-webhook] DB 반영 실패", { ...meta, message: (e as Error)?.message });
    return NextResponse.json({ error: "server_error" }, { status: 500 });   // 그로블이 재전송한다
  }
  if (meta.type === "payment.completed") {
    // 상품 ID는 개인정보가 아니라 남긴다 (우리 상품 ID 설정이 맞는지 확인용). 구매자 정보는 남기지 않는다
    const contentId = (body as { data?: { object?: { content?: { id?: unknown } } } }).data?.object?.content?.id;
    console.warn("[groble-webhook] 결제 이벤트 무시", { ...meta, reason: decision.reason, contentId: typeof contentId === "string" ? contentId.slice(0, 64) : null, expected: contentIds });
  }
  return NextResponse.json({ ok: true, ignored: decision.reason });
}
