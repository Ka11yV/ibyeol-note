import { NextResponse, type NextRequest } from "next/server";
import { getOrMakePreview } from "@/lib/server/tarot";

export const runtime = "nodejs";
export const maxDuration = 60;

/** POST /api/tarot/{id}/preview?t= — 결제 전 첫 풀이 (처음 한 번 만들고, 다음부터는 저장된 것) */
export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  try {
    const r = await getOrMakePreview(id, request.nextUrl.searchParams.get("t"));
    if (r.ok) return NextResponse.json({ story: r.story, hookLead: r.hookLead });
    const status = { not_found: 404, not_available: 409, failed: 502 }[r.error];
    return NextResponse.json({ error: r.error }, { status });
  } catch (e) {
    console.error("[api/tarot/preview] error", { id, name: (e as Error)?.name });
    return NextResponse.json({ error: "server_error" }, { status: 500 });
  }
}
