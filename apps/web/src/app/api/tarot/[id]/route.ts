import { NextResponse, type NextRequest } from "next/server";
import { getTarot } from "@/lib/server/tarot";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** GET /api/tarot/{id}?t= — 결제 반영 확인용 (결제 여부·풀이 상태만) */
export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const v = await getTarot(id, request.nextUrl.searchParams.get("t"));
  if (!v) return NextResponse.json({ error: "not_found" }, { status: 404 });
  return NextResponse.json({ isPaid: v.isPaid, status: v.status }, { headers: { "Cache-Control": "no-store" } });
}
