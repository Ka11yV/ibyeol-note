import "server-only";
import { db } from "./supabase";

/** 결제 전환 단계. supabase/migrations/0003_funnel.sql 의 check 목록과 같다 */
export const FUNNEL_STEPS = [
  "summary_viewed", "paywall_viewed", "checkout_viewed", "checkout_opened", "paid", "report_viewed",
] as const;
export type FunnelStep = (typeof FUNNEL_STEPS)[number];

let warned = false;

/**
 * 단계 기록. 분석 하나당 단계마다 한 번만 남는다(중복은 무시).
 * 측정이 실패해도 화면·결제에는 영향을 주지 않는다 (테이블이 아직 없을 때 포함).
 */
export async function trackFunnel(analysisId: string, step: FunnelStep): Promise<void> {
  try {
    const { error } = await db().from("funnel_events")
      .upsert({ analysis_id: analysisId, step }, { onConflict: "analysis_id,step", ignoreDuplicates: true });
    if (error && !warned) {
      warned = true;
      console.warn("[funnel] 기록 실패 (0003_funnel.sql 적용 여부 확인)", { code: error.code });
    }
  } catch { /* 측정 실패는 무시 */ }
}
