import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { db } from "@/lib/server/supabase";
import { detectInApp } from "@/lib/in-app-browser";
import { isOwnerRequest, OWNER_COOKIE } from "@/lib/server/owner";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const int = (max: number) => z.number().int().min(0).max(max);
const Body = z.object({
  fileKind: z.enum(["txt", "csv", "zip", "multi", "other"]),
  files: int(1000), parts: int(1000), totalKb: int(10_000_000), messages: int(10_000_000), rangeDays: int(100_000),
  savedGapDays: z.number().int().min(-100_000).max(100_000).nullable(),
  unparsed: int(100_000_000), oddLines: int(100_000_000),
  // 형식 모양만: 9·가·a·A 와 기호. 다른 글자(이름·내용)가 섞이면 버린다
  oddShape: z.string().max(40).nullable(),
  truncated: z.boolean(),
}).strict();
let warned = false;

/** POST /api/parse-diag — 파일 읽기 진단 (익명, 내용 없음). 항상 204 */
export async function POST(request: NextRequest) {
  try {
    if (!isOwnerRequest(request.cookies.get(OWNER_COOKIE)?.value)) {
      const p = Body.safeParse(JSON.parse(await request.text()));
      if (p.success) {
        const ua = request.headers.get("user-agent") ?? "";
        const device = detectInApp(ua) ? "inapp" : /Mobi|Android|iPhone|iPad/i.test(ua) ? "mobile" : "desktop";
        const d = p.data;
        const { error } = await db().from("parse_diagnostics").insert({
          device, file_kind: d.fileKind, files: d.files, parts: d.parts, total_kb: d.totalKb, messages: d.messages, range_days: d.rangeDays,
          saved_gap_days: d.savedGapDays, unparsed: d.unparsed, odd_lines: d.oddLines, truncated: d.truncated,
          // 형식 모양만 남긴다: 9·가·a·A·공백·기호 외의 글자(혹시 섞인 이름·내용·이모지)는 · 로 바꾼다
          odd_shape: d.oddShape ? d.oddShape.replace(/[^9가aA\s.,:\-/()[\]]/g, "·").slice(0, 40) : null,
        });
        if (error && !warned) { warned = true; console.warn("[parse-diag] 기록 실패 (0018_parse_diagnostics.sql 적용 여부 확인)", { code: error.code }); }
      }
    }
  } catch { /* 무시 */ }
  return new NextResponse(null, { status: 204 });
}
