import { isOwnerRequest, OWNER_COOKIE } from "@/lib/server/owner";
import { NextResponse, type NextRequest } from "next/server";
import { readGrobleTarotProductId } from "@/lib/payments/groble";
import { createTarotOrder } from "@/lib/server/orders";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** POST /api/tarot/{id}/checkout?t= — 깊은 풀이 주문을 만들고 그로블 결제창 주소를 돌려준다 */
export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const productId = readGrobleTarotProductId();
  if (!productId) return NextResponse.json({ error: "not_configured" }, { status: 503 });
  try {
    const r = await createTarotOrder(id, request.nextUrl.searchParams.get("t"), isOwnerRequest(request.cookies.get(OWNER_COOKIE)?.value));
    if (!r.ok) return NextResponse.json({ error: r.error }, { status: r.error === "not_found" ? 404 : 409 });
    return NextResponse.json({
      orderId: r.orderId,
      url: `https://groble.im/payment/${encodeURIComponent(productId)}?ref=${encodeURIComponent(r.orderId)}`,
    }, { status: 201, headers: { "Cache-Control": "no-store" } });
  } catch (e) {
    console.error("[api/tarot/checkout] failed", { id, message: (e as Error)?.message });
    return NextResponse.json({ error: "server_error" }, { status: 500 });
  }
}
