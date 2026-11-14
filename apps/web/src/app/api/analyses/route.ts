import { after, NextResponse, type NextRequest } from "next/server";
import { AnalyzeRequestSchema } from "@/lib/analysis/schema";
import { clientIp } from "@/lib/analysis/rate-limit-policy";
import { createAnalysis, runAnalysis } from "@/lib/server/analyses";
import { checkRateLimit, hashIp } from "@/lib/server/rate-limit";

export const runtime = "nodejs";
// AI 분석은 수십 초~수 분 걸릴 수 있다. after()로 응답 후 계속 처리 (Vercel 함수 최대 시간)
export const maxDuration = 300;

const MAX_BODY_BYTES = 1_000_000;

export async function POST(request: NextRequest) {
  const len = Number(request.headers.get("content-length") ?? 0);
  if (len > MAX_BODY_BYTES) return NextResponse.json({ error: "too_large" }, { status: 413 });

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "invalid_json" }, { status: 400 });
  }
  const parsed = AnalyzeRequestSchema.safeParse(body);
  // 검증 에러 상세에는 입력 값이 섞일 수 있어 응답·로그 모두 경로만 남긴다
  if (!parsed.success) {
    return NextResponse.json({ error: "invalid_payload", paths: parsed.error.issues.slice(0, 5).map((i) => i.path.join(".")) }, { status: 400 });
  }

  try {
    const ipHash = hashIp(clientIp(request.headers));
    const decision = await checkRateLimit(ipHash);
    if (!decision.allowed) {
      console.warn("[api/analyses] rate limited", { reason: decision.reason });
      return NextResponse.json(
        { error: "rate_limited", reason: decision.reason },
        { status: 429, headers: { "Retry-After": String(decision.retryAfterSec) } },
      );
    }
    const { id, token } = await createAnalysis(parsed.data, ipHash);
    after(() => runAnalysis(id, parsed.data));
    return NextResponse.json({ id, token }, { status: 202 });
  } catch (e) {
    console.error("[api/analyses] create failed", { name: (e as Error)?.name, message: (e as Error)?.message });
    return NextResponse.json({ error: "server_error" }, { status: 500 });
  }
}
