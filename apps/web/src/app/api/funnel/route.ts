import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { getAnalysisView } from "@/lib/server/analyses";
import { trackFunnel } from "@/lib/server/funnel";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** 브라우저에서만 알 수 있는 단계 (결제 안내가 실제로 화면에 들어왔는지) */
const Body = z.object({ id: z.string().max(64), t: z.string().max(100), step: z.literal("paywall_viewed") }).strict();

/** POST /api/funnel {id, t, step} — 토큰이 맞을 때만 기록. 응답은 항상 204 (측정은 화면에 영향 없음) */
export async function POST(request: NextRequest) {
  try {
    const parsed = Body.safeParse(await request.json());
    if (parsed.success) {
      const view = await getAnalysisView(parsed.data.id, parsed.data.t);
      if (view && view.reportState === "locked") await trackFunnel(view.id, parsed.data.step);
    }
  } catch { /* 무시 */ }
  return new NextResponse(null, { status: 204 });
}
