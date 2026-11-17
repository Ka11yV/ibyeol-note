import { isOwnerRequest, OWNER_COOKIE } from "@/lib/server/owner";
import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { createOrder } from "@/lib/server/orders";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const Body = z.object({ id: z.string().max(64), t: z.string().max(100) }).strict();

/** POST /api/checkout {id, t} — 결제 직전에 주문을 만들고 주문 ID를 돌려준다 */
export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "invalid_json" }, { status: 400 });
  }
  const parsed = Body.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "invalid_payload" }, { status: 400 });

  try {
    const r = await createOrder(parsed.data.id, parsed.data.t, isOwnerRequest(request.cookies.get(OWNER_COOKIE)?.value));
    if (!r.ok) {
      const status = r.error === "not_found" ? 404 : 409;
      return NextResponse.json({ error: r.error }, { status });
    }
    return NextResponse.json({ orderId: r.orderId }, { status: 201, headers: { "Cache-Control": "no-store" } });
  } catch (e) {
    console.error("[api/checkout] failed", { id: parsed.data.id, message: (e as Error)?.message });
    return NextResponse.json({ error: "server_error" }, { status: 500 });
  }
}
