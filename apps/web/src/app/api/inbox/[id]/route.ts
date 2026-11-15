import { NextResponse, type NextRequest } from "next/server";
import { getInboxStatus } from "@/lib/server/inbox";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** GET /api/inbox/{id}?t= — 메일이 왔는지 (브라우저가 2초마다 묻는다) */
export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const s = await getInboxStatus(id, request.nextUrl.searchParams.get("t"));
  if (!s) return NextResponse.json({ error: "not_found" }, { status: 404 });
  return NextResponse.json(s, { headers: { "Cache-Control": "no-store" } });
}
