import { NextResponse, type NextRequest } from "next/server";
import { makeDeepReading } from "@/lib/server/tarot";

export const runtime = "nodejs";
export const maxDuration = 120;

/** POST /api/tarot/{id}/deep?t= — 결제된 뒤 깊은 풀이를 만든다 (한 번만, 이미 있으면 그대로) */
export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  try {
    const r = await makeDeepReading(id, request.nextUrl.searchParams.get("t"));
    if (r.ok) return NextResponse.json({ deep: r.view.deep });
    const status = { not_found: 404, not_paid: 402, busy: 409, failed: 502 }[r.error];
    return NextResponse.json({ error: r.error }, { status });
  } catch (e) {
    console.error("[api/tarot/deep] error", { id, name: (e as Error)?.name, message: (e as Error)?.message });
    return NextResponse.json({ error: "server_error" }, { status: 500 });
  }
}
