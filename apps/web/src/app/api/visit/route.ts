import { NextResponse, type NextRequest } from "next/server";
import { cleanCampaign, cleanSource } from "@/lib/ref-source";
import { db } from "@/lib/server/supabase";

export const runtime = "nodejs";

/** POST /api/visit — utm 링크로 들어온 방문 한 번 (경로 이름·캠페인·페이지만). 실패해도 화면에는 영향 없음 */
export async function POST(request: NextRequest) {
  let b: { source?: string; campaign?: string | null; path?: string } = {};
  try { b = await request.json(); } catch { /* 빈 값 */ }
  const source = cleanSource(b.source);
  if (!source) return new NextResponse(null, { status: 204 });
  const path = typeof b.path === "string" && /^\/[\w\-/]{0,99}$/.test(b.path) ? b.path : null;
  try {
    await db().from("visits").insert({ source, campaign: cleanCampaign(b.campaign), path });
  } catch { /* 측정 실패는 무시 */ }
  return new NextResponse(null, { status: 204 });
}
