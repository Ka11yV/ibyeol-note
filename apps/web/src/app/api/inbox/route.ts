import { NextResponse, type NextRequest } from "next/server";
import { clientIp } from "@/lib/analysis/rate-limit-policy";
import { createInbox } from "@/lib/server/inbox";
import { hashIp } from "@/lib/server/rate-limit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** POST /api/inbox — 메일로 대화 보내기용 일회용 주소 발급 (30분, IP당 시간당 5개) */
export async function POST(request: NextRequest) {
  try {
    const r = await createInbox(hashIp(clientIp(request.headers)));
    if (!r.ok) {
      return NextResponse.json({ error: r.error }, { status: r.error === "rate_limited" ? 429 : 503 });
    }
    return NextResponse.json(
      { id: r.localPart, address: r.address, token: r.token, expiresAt: r.expiresAt },
      { status: 201, headers: { "Cache-Control": "no-store" } },
    );
  } catch (e) {
    console.error("[api/inbox] create failed", { message: (e as Error)?.message });
    return NextResponse.json({ error: "server_error" }, { status: 500 });
  }
}
