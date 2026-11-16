import { NextResponse, type NextRequest } from "next/server";
import { clientIp } from "@/lib/analysis/rate-limit-policy";
import { hashIp } from "@/lib/server/rate-limit";
import { createTarot } from "@/lib/server/tarot";
import { isOwnerRequest, OWNER_COOKIE } from "@/lib/server/owner";
import { TarotCreateSchema } from "@/lib/tarot/spread";
import { parseRefCookie, REF_COOKIE } from "@/lib/ref-source";

export const runtime = "nodejs";

/** POST /api/tarot — 질문을 받고 카드 3장을 뽑는다 (무료, IP당 하루 10번) */
export async function POST(request: NextRequest) {
  let body: unknown;
  try { body = await request.json(); } catch { return NextResponse.json({ error: "invalid_json" }, { status: 400 }); }
  const parsed = TarotCreateSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "invalid_payload" }, { status: 400 });
  try {
    const r = await createTarot(parsed.data, hashIp(clientIp(request.headers)), isOwnerRequest(request.cookies.get(OWNER_COOKIE)?.value), parseRefCookie(request.cookies.get(REF_COOKIE)?.value));
    if (!r.ok) return NextResponse.json({ error: r.error }, { status: 429 });
    return NextResponse.json({ id: r.id, token: r.token }, { status: 201 });
  } catch (e) {
    console.error("[api/tarot] create failed", { name: (e as Error)?.name, message: (e as Error)?.message });
    return NextResponse.json({ error: "server_error" }, { status: 500 });
  }
}
