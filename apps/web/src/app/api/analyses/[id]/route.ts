import { NextResponse, type NextRequest } from "next/server";
import { deleteAnalysis, getAnalysisView } from "@/lib/server/analyses";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** GET /api/analyses/{id}?t={token} — 토큰이 틀리면 404. report는 결제 후에만 포함 */
export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const view = await getAnalysisView(id, request.nextUrl.searchParams.get("t"));
  if (!view) return NextResponse.json({ error: "not_found" }, { status: 404 });
  return NextResponse.json(view, { headers: { "Cache-Control": "no-store" } });
}

/** DELETE /api/analyses/{id}?t={token} — "지금 삭제" */
export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  try {
    const ok = await deleteAnalysis(id, request.nextUrl.searchParams.get("t"));
    if (!ok) return NextResponse.json({ error: "not_found" }, { status: 404 });
    return new NextResponse(null, { status: 204 });
  } catch (e) {
    console.error("[api/analyses] delete failed", { id, message: (e as Error)?.message });
    return NextResponse.json({ error: "server_error" }, { status: 500 });
  }
}
