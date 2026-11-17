import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { db } from "@/lib/server/supabase";
import { DETAIL_RE, EVENT_STEPS, SID_RE } from "@/lib/events";
import { detectInApp } from "@/lib/in-app-browser";
import { parseRefCookie, REF_COOKIE } from "@/lib/ref-source";
import { isOwnerRequest, OWNER_COOKIE } from "@/lib/server/owner";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const Body = z.object({ sid: z.string().regex(SID_RE), step: z.enum(EVENT_STEPS), detail: z.string().regex(DETAIL_RE).default("") }).strict();
const BOT = /bot|crawl|spider|slurp|Yeti|Daum|facebookexternalhit|Headless|Lighthouse|preview/i;
let warned = false;

/** 기기 종류만 남긴다 (브라우저 정보 원문은 저장하지 않음) */
function device(ua: string): "mobile" | "desktop" | "inapp" {
  if (detectInApp(ua)) return "inapp";
  return /Mobi|Android|iPhone|iPad|iPod/i.test(ua) ? "mobile" : "desktop";
}

/** POST /api/events {sid, step, detail} — 익명 단계 기록. 항상 204 */
export async function POST(request: NextRequest) {
  try {
    const ua = request.headers.get("user-agent") ?? "";
    // 봇과 운영자 브라우저(테스트)는 세지 않는다
    if (!BOT.test(ua) && !isOwnerRequest(request.cookies.get(OWNER_COOKIE)?.value)) {
      const parsed = Body.safeParse(JSON.parse(await request.text()));
      if (parsed.success) {
        const { error } = await db().from("events").upsert(
          { sid: parsed.data.sid, step: parsed.data.step, detail: parsed.data.detail, device: device(ua), source: parseRefCookie(request.cookies.get(REF_COOKIE)?.value) },
          { onConflict: "sid,step,detail", ignoreDuplicates: true },
        );
        if (error && !warned) { warned = true; console.warn("[events] 기록 실패 (0016_events.sql 적용 여부 확인)", { code: error.code }); }
      }
    }
  } catch { /* 측정 실패는 무시 */ }
  return new NextResponse(null, { status: 204 });
}
