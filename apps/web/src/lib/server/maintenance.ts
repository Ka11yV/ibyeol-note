import "server-only";
import { STUCK_AFTER_MS } from "../analysis/view-state";
import { db } from "./supabase";

/** 거래 기록 보존 기간 (전자상거래법: 대금결제·청약철회 기록 5년) */
export const ORDER_RETENTION_MS = 5 * 365 * 24 * 3600_000;

export interface MaintenanceResult { stuckMarkedFailed: number; expiredAnalysesDeleted: number; oldOrdersDeleted: number }

/**
 * 하루 한 번 도는 정리 작업 (개인정보처리방침의 보관 기간 약속을 지키는 곳).
 *  1) 분석 중에 멈춘 행 → failed (화면에서는 이미 실패로 보이고, 다시 시도할 수 있다)
 *  2) 만료된 분석 결과 완전 삭제: 생성 90일 지남, 또는 '지금 삭제' 후 24시간 지남.
 *     이용 단계 기록(funnel_events)은 함께 지워지고, 주문(거래 기록)은 분석과의 연결만 끊긴다.
 *  3) 5년 지난 거래 기록 삭제
 * 로그에는 개수만 남긴다.
 */
export async function runMaintenance(now = Date.now()): Promise<MaintenanceResult> {
  const stuck = await db().from("analyses")
    .update({ status: "failed", analyzing_since: null })
    .eq("status", "analyzing")
    .lt("analyzing_since", new Date(now - STUCK_AFTER_MS).toISOString())
    .select("id");
  if (stuck.error) throw new Error(`stuck update failed: ${stuck.error.code}`);

  const expired = await db().from("analyses")
    .delete()
    .lt("expires_at", new Date(now).toISOString())
    .select("id");
  if (expired.error) throw new Error(`expired delete failed: ${expired.error.code}`);

  const orders = await db().from("orders")
    .delete()
    .lt("created_at", new Date(now - ORDER_RETENTION_MS).toISOString())
    .select("id");
  if (orders.error) throw new Error(`orders delete failed: ${orders.error.code}`);

  return {
    stuckMarkedFailed: stuck.data?.length ?? 0,
    expiredAnalysesDeleted: expired.data?.length ?? 0,
    oldOrdersDeleted: orders.data?.length ?? 0,
  };
}
