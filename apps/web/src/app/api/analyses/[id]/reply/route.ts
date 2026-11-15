import { NextResponse, type NextRequest } from "next/server";
import { ReplyHelpRequestSchema } from "@/lib/analysis/schema";
import { spendReplyHelp } from "@/lib/server/reply";

export const runtime = "nodejs";
export const maxDuration = 120;

const MAX_BODY_BYTES = 20_000;

/**
 * POST /api/analyses/{id}/reply?t={token} — 답장 도우미 (상세 리포트 결제 후 30일, 3번).
 * 요청·응답 본문은 저장하지도 로그에 남기지도 않는다.
 */
export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (Number(request.headers.get("content-length") ?? 0) > MAX_BODY_BYTES) {
    return NextResponse.json({ error: "too_large" }, { status: 413 });
  }
  let body: unknown;
  try { body = await request.json(); } catch { return NextResponse.json({ error: "invalid_json" }, { status: 400 }); }
  const parsed = ReplyHelpRequestSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "invalid_payload" }, { status: 400 });

  try {
    const r = await spendReplyHelp(id, request.nextUrl.searchParams.get("t"), parsed.data);
    if (r.ok) return NextResponse.json({ ...r.result.output, safetyFlag: r.result.safetyFlag, allowance: r.allowance });
    const status = { not_found: 404, used_up: 429, expired: 410, failed: 502 }[r.error];
    return NextResponse.json({ error: r.error }, { status });
  } catch (e) {
    console.error("[api/reply] error", { id, name: (e as Error)?.name, message: (e as Error)?.message });
    return NextResponse.json({ error: "server_error" }, { status: 500 });
  }
}
