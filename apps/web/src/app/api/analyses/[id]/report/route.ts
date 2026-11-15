import { after, NextResponse, type NextRequest } from "next/server";
import { AnalyzeRequestSchema } from "@/lib/analysis/schema";
import { claimReport, runReport } from "@/lib/server/analyses";

export const runtime = "nodejs";
// 상세 분석은 1~2분(재시도 시 더) 걸린다. after()로 응답 후 계속 처리 (Vercel 함수 최대 시간)
export const maxDuration = 300;

const MAX_BODY_BYTES = 1_000_000;

/**
 * POST /api/analyses/{id}/report?t={token} — 결제가 확인된 뒤 상세 분석 시작.
 * 서버는 대화를 저장하지 않으므로, 브라우저가 결제 전까지 보관한 가린 대화를 이때 다시 보낸다.
 * 결제되지 않았거나 이미 진행 중·완료면 시작하지 않는다 (한 결제에 한 번).
 */
export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const len = Number(request.headers.get("content-length") ?? 0);
  if (len > MAX_BODY_BYTES) return NextResponse.json({ error: "too_large" }, { status: 413 });

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "invalid_json" }, { status: 400 });
  }
  const parsed = AnalyzeRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "invalid_payload", paths: parsed.error.issues.slice(0, 5).map((i) => i.path.join(".")) }, { status: 400 });
  }

  try {
    const result = await claimReport(id, request.nextUrl.searchParams.get("t"));
    if (result === "not_found") return NextResponse.json({ error: "not_found" }, { status: 404 });
    if (result === "not_paid") return NextResponse.json({ error: "not_paid" }, { status: 402 });
    if (result === "busy") return NextResponse.json({ error: "already_started" }, { status: 409 });
    after(() => runReport(id, parsed.data));
    return NextResponse.json({ ok: true }, { status: 202 });
  } catch (e) {
    console.error("[api/report] start failed", { id, name: (e as Error)?.name, message: (e as Error)?.message });
    return NextResponse.json({ error: "server_error" }, { status: 500 });
  }
}
