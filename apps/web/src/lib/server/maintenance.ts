import "server-only";
import { STUCK_AFTER_MS } from "../analysis/view-state";
import { PAYLOAD_TTL_MS } from "./inbox";
import { db } from "./supabase";

/** 거래 기록 보존 기간 (전자상거래법: 대금결제·청약철회 기록 5년) */
export const ORDER_RETENTION_MS = 5 * 365 * 24 * 3600_000;

export interface MaintenanceResult {
  oldVisitsDeleted: number; oldEventsDeleted: number; oldDiagnosticsDeleted: number;
  stuckMarkedFailed: number; expiredAnalysesDeleted: number; oldOrdersDeleted: number;
  inboxPayloadsWiped: number; inboxesDeleted: number; expiredTarotDeleted: number;
}

/**
 * 하루 한 번 도는 정리 작업 (개인정보처리방침의 보관 기간 약속을 지키는 곳).
 *  1) 분석 중에 멈춘 행 → failed (화면에서는 이미 실패로 보이고, 다시 시도할 수 있다)
 *  2) 만료된 분석 결과 완전 삭제: 생성 90일 지남, 또는 '지금 삭제' 후 24시간 지남.
 *     이용 단계 기록(funnel_events)은 함께 지워지고, 주문(거래 기록)은 분석과의 연결만 끊긴다.
 *  3) 5년 지난 거래 기록 삭제
 *  4) 메일 보관함: 10분 넘게 안 가져간 암호문을 지우고, 만료된 지 하루 지난 주소 행을 지운다
 *  5) 30일 지난 타로 기록 삭제 (주문은 연결만 끊긴다)
 *  6) 90일 지난 익명 이용 단계 기록(events) 삭제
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

  const wiped = await db().from("email_inboxes")
    .update({ status: "failed", error: "timeout", payload: null, payload_iv: null })
    .eq("status", "received").lt("received_at", new Date(now - PAYLOAD_TTL_MS).toISOString())
    .select("local_part");
  if (wiped.error) throw new Error(`inbox wipe failed: ${wiped.error.code}`);

  const inboxes = await db().from("email_inboxes")
    .delete()
    .lt("expires_at", new Date(now - 24 * 3600_000).toISOString())
    .select("local_part");
  if (inboxes.error) throw new Error(`inbox delete failed: ${inboxes.error.code}`);

  const tarot = await db().from("tarot_readings").delete().lt("expires_at", new Date(now).toISOString()).select("id");
  // 표가 아직 없으면(마이그레이션 0008 전) 건너뛴다
  if (tarot.error && tarot.error.code !== "PGRST205" && tarot.error.code !== "42P01") throw new Error(`tarot delete failed: ${tarot.error.code}`);

  // 유입 경로 방문 기록은 1년 (표가 아직 없으면 건너뜀)
  const visits = await db().from("visits").delete().lt("created_at", new Date(now - 365 * 86_400_000).toISOString()).select("id");

  // 익명 이용 단계 기록은 90일 (표가 아직 없으면 건너뜀)
  const events = await db().from("events").delete({ count: "exact" }).lt("created_at", new Date(now - 90 * 86_400_000).toISOString());
  const diags = await db().from("parse_diagnostics").delete({ count: "exact" }).lt("created_at", new Date(now - 90 * 86_400_000).toISOString());

  return {
    oldVisitsDeleted: visits.error ? 0 : visits.data?.length ?? 0,
    oldEventsDeleted: events.error ? 0 : events.count ?? 0,
    oldDiagnosticsDeleted: diags.error ? 0 : diags.count ?? 0,
    expiredTarotDeleted: tarot.data?.length ?? 0,
    inboxPayloadsWiped: wiped.data?.length ?? 0,
    inboxesDeleted: inboxes.data?.length ?? 0,
    stuckMarkedFailed: stuck.data?.length ?? 0,
    expiredAnalysesDeleted: expired.data?.length ?? 0,
    oldOrdersDeleted: orders.data?.length ?? 0,
  };
}
