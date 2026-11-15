import { timingSafeEqual } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { runMaintenance } from "@/lib/server/maintenance";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** 비밀값 비교 (길이가 달라도 시간 차이로 새지 않게) */
function authorized(header: string | null, secret: string): boolean {
  const given = Buffer.from(header?.replace(/^Bearer\s+/i, "") ?? "", "utf8");
  const expected = Buffer.from(secret, "utf8");
  return given.length === expected.length && timingSafeEqual(given, expected);
}

/**
 * POST /api/cron/maintenance — 하루 한 번 정리 작업 (.github/workflows/maintenance.yml 이 부른다).
 * Authorization: Bearer {CRON_SECRET}. 비밀값이 없거나 틀리면 아무것도 하지 않는다.
 */
export async function POST(request: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (!secret || secret.length < 32) {
    console.error("[cron] CRON_SECRET 이 없거나 너무 짧아요 (32자 이상)");
    return NextResponse.json({ error: "not_configured" }, { status: 500 });
  }
  if (!authorized(request.headers.get("authorization"), secret)) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  try {
    const result = await runMaintenance();
    console.info("[cron] maintenance", result);
    return NextResponse.json({ ok: true, ...result });
  } catch (e) {
    console.error("[cron] maintenance failed", { message: (e as Error)?.message });
    return NextResponse.json({ error: "server_error" }, { status: 500 });
  }
}
