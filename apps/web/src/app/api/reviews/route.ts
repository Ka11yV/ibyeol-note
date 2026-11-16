import { NextResponse, type NextRequest } from "next/server";
import { ReviewSchema, saveReview } from "@/lib/server/reviews";

export const runtime = "nodejs";

/** POST /api/reviews — 후기 (결과를 받은 사람만, 한 번). 한 줄 후기는 기기에서 가린 뒤 받는다 */
export async function POST(request: NextRequest) {
  let body: unknown;
  try { body = await request.json(); } catch { return NextResponse.json({ error: "invalid_json" }, { status: 400 }); }
  const parsed = ReviewSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "invalid_payload" }, { status: 400 });
  try {
    const r = await saveReview(parsed.data);
    const status = { saved: 201, not_found: 404, not_eligible: 403, duplicate: 409 }[r.result];
    // 쿠폰 코드는 이 응답에만 실린다 (캐시하지 않음, 로그에 남기지 않음)
    return NextResponse.json(r, { status, headers: { "Cache-Control": "no-store" } });
  } catch (e) {
    console.error("[api/reviews] error", { name: (e as Error)?.name, message: (e as Error)?.message });
    return NextResponse.json({ error: "server_error" }, { status: 500 });
  }
}
