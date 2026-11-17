import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { db } from "@/lib/server/supabase";
import { getTarot } from "@/lib/server/tarot";
import { TAROT_FUNNEL_STEPS } from "@/lib/tarot/funnel-steps";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const Body = z.object({ t: z.string().max(100), step: z.enum(TAROT_FUNNEL_STEPS) }).strict();
let warned = false;

/**
 * POST /api/tarot/{id}/funnel {t, step} — 토큰이 맞고 아직 결제 전일 때만 기록.
 * 응답은 항상 204: 측정이 실패해도(테이블이 아직 없어도) 화면과 결제에는 영향이 없다.
 */
export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const parsed = Body.safeParse(await request.json());
    if (parsed.success) {
      const view = await getTarot(id, parsed.data.t);
      if (view && !view.isPaid) {
        const { error } = await db().from("tarot_funnel_events")
          .upsert({ tarot_id: view.id, step: parsed.data.step }, { onConflict: "tarot_id,step", ignoreDuplicates: true });
        if (error && !warned) { warned = true; console.warn("[tarot-funnel] 기록 실패 (0014_tarot_funnel.sql 적용 여부 확인)", { code: error.code }); }
      }
    }
  } catch { /* 측정 실패는 무시 */ }
  return new NextResponse(null, { status: 204 });
}
