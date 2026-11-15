import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { verifyInternal } from "@reconnect/analyzer";
import { claimInbox, deliverInbox, failInbox } from "@/lib/server/inbox";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const Body = z.discriminatedUnion("op", [
  z.object({ op: z.literal("claim"), localPart: z.string().max(32) }),
  z.object({ op: z.literal("deliver"), localPart: z.string().max(32), fileName: z.string().max(200), iv: z.string().max(64), data: z.string() }),
  z.object({ op: z.literal("fail"), localPart: z.string().max(32), reason: z.string().max(40) }),
]);

/**
 * POST /api/internal/inbox — 이메일 Worker 전용. HMAC 서명(INTERNAL_API_SECRET)이 맞아야 한다.
 * 로그에는 op와 결과만 (주소 전체·파일 내용 없음).
 */
export async function POST(request: NextRequest) {
  const secret = process.env.INTERNAL_API_SECRET;
  if (!secret || secret.length < 32) return NextResponse.json({ error: "not_configured" }, { status: 500 });
  const raw = await request.text();
  const ok = await verifyInternal(secret, request.headers.get("x-internal-timestamp"), request.headers.get("x-internal-signature"), raw);
  if (!ok) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  let body: z.infer<typeof Body>;
  try {
    body = Body.parse(JSON.parse(raw));
  } catch {
    return NextResponse.json({ error: "invalid_payload" }, { status: 400 });
  }
  try {
    const done = body.op === "claim" ? await claimInbox(body.localPart)
      : body.op === "deliver" ? await deliverInbox(body.localPart, body.fileName, body.iv, body.data)
      : await failInbox(body.localPart, body.reason);
    console.info("[internal/inbox]", { op: body.op, done });
    return NextResponse.json({ ok: done }, { status: done ? 200 : 404 });
  } catch (e) {
    console.error("[internal/inbox] failed", { op: body.op, message: (e as Error)?.message });
    return NextResponse.json({ error: "server_error" }, { status: 500 });
  }
}
