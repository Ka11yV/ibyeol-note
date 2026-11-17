import { after, NextResponse, type NextRequest } from "next/server";
import { parseRefCookie, REF_COOKIE } from "@/lib/ref-source";
import { AnalyzeRequestSchema } from "@/lib/analysis/schema";
import { clientIp } from "@/lib/analysis/rate-limit-policy";
import { createAnalysis, reuseByFingerprint, runSummary } from "@/lib/server/analyses";
import { chatFingerprint } from "@/lib/server/fingerprint";
import { isOwnerRequest, OWNER_COOKIE } from "@/lib/server/owner";
import { checkRateLimit, hashIp } from "@/lib/server/rate-limit";

export const runtime = "nodejs";
// 무료 요약은 몇 초면 끝나지만, after()로 응답 후 처리한다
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
    // 같은 대화(같은 '나')는 새로 분석하지 않고 이전 결과로 — 횟수 제한에도 세지 않는다
    const fingerprint = chatFingerprint(parsed.data);
    const reused = await reuseByFingerprint(fingerprint);
    if (reused) return NextResponse.json({ ...reused, reused: true }, { status: 200 });

    const ipHash = hashIp(clientIp(request.headers));
    // 운영자 브라우저(/owner 에서 켬)는 하루 제한을 받지 않는다 (테스트용)
    const decision = isOwnerRequest(request.cookies.get(OWNER_COOKIE)?.value) ? { allowed: true as const } : await checkRateLimit(ipHash);
    if (!decision.allowed) {
      console.warn("[api/analyses] rate limited", { reason: decision.reason });
      return NextResponse.json(
        { error: "rate_limited", reason: decision.reason },
        { status: 429, headers: { "Retry-After": String(decision.retryAfterSec) } },
      );
    }
    const via = request.headers.get("x-chat-via") === "email" ? "email" : "upload";
    const { id, token } = await createAnalysis(parsed.data, ipHash, fingerprint, parseRefCookie(request.cookies.get(REF_COOKIE)?.value), via);
    after(() => runSummary(id, parsed.data));   // 결제 전에는 무료 요약만 (상세 분석은 결제 후 /report)
    return NextResponse.json({ id, token }, { status: 202 });
  } catch (e) {
    console.error("[api/analyses] create failed", { name: (e as Error)?.name, message: (e as Error)?.message });
    return NextResponse.json({ error: "server_error" }, { status: 500 });
  }
}
