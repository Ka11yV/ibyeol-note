import { NextResponse, type NextRequest } from "next/server";
import { askFollowup } from "@/lib/server/tarot";
import { TarotFollowupRequestSchema } from "@/lib/tarot/spread";

export const runtime = "nodejs";
export const maxDuration = 90;

/** POST /api/tarot/{id}/followup?t= — 이어서 묻기 (보충 카드 한 장). 질문은 브라우저에서 가린 뒤 받는다 */
export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  let body: unknown;
  try { body = await request.json(); } catch { return NextResponse.json({ error: "invalid_json" }, { status: 400 }); }
  const parsed = TarotFollowupRequestSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "invalid_payload" }, { status: 400 });
  try {
    const r = await askFollowup(id, request.nextUrl.searchParams.get("t"), parsed.data.question, parsed.data.clientSafetyFlag);
    if (r.ok) return NextResponse.json(r);
    const status = { not_found: 404, not_ready: 409, done: 410, failed: 502 }[r.error];
    return NextResponse.json({ error: r.error }, { status });
  } catch (e) {
    console.error("[api/tarot/followup] error", { id, name: (e as Error)?.name });
    return NextResponse.json({ error: "server_error" }, { status: 500 });
  }
}
