import "server-only";
import { stripMsgIds } from "../strip-msg-ids";
import { AnalysisFailedError } from "../analysis/generate";
import { serverCaller } from "./llm-usage";
import { generateReply, type ReplyResult } from "../analysis/reply";
import type { ReplyHelpRequest, ReportT, StoredSummaryT } from "../analysis/schema";
import { db } from "./supabase";
import { isUuid, verifyToken } from "./token";

/**
 * 답장 도우미: 상세 리포트를 산 분석에 결제 후 30일 동안 3번.
 * 받은 메시지·답장은 저장하지 않는다. reply_helps에는 사용 시각만 남긴다.
 */
export const REPLY_LIMIT = 3;
export const REPLY_WINDOW_DAYS = 30;

export interface ReplyAllowance { remaining: number; until: string; open: boolean }

/** 순수 계산: 결제 시각과 사용 횟수로 남은 횟수·기한 */
export function computeAllowance(paidAt: string, used: number, now = Date.now()): ReplyAllowance {
  const until = new Date(Date.parse(paidAt) + REPLY_WINDOW_DAYS * 86_400_000);
  const remaining = Math.max(0, REPLY_LIMIT - used);
  return { remaining, until: until.toISOString(), open: remaining > 0 && until.getTime() > now };
}

interface PaidRow { id: string; token_hash: string; is_paid: boolean; report: ReportT | null; summary: StoredSummaryT | null; created_at: string }

async function loadPaid(id: string, token: string | null): Promise<PaidRow | null> {
  if (!isUuid(id)) return null;
  const { data } = await db().from("analyses")
    .select("id, token_hash, is_paid, report, summary, created_at")
    .eq("id", id).gt("expires_at", new Date().toISOString()).maybeSingle();
  if (!data || !verifyToken(token, data.token_hash) || !data.is_paid || !data.report) return null;
  return data as PaidRow;
}

/** 결제 시각: 결제된 주문의 paid_at. 없으면(개발용 수동 결제) 분석 생성 시각 */
async function paidAt(row: PaidRow): Promise<string> {
  const { data } = await db().from("orders").select("paid_at")
    .eq("analysis_id", row.id).eq("status", "paid").not("paid_at", "is", null)
    .order("paid_at", { ascending: true }).limit(1).maybeSingle();
  return (data?.paid_at as string | undefined) ?? row.created_at;
}

async function usedCount(id: string): Promise<number> {
  const { count, error } = await db().from("reply_helps").select("id", { count: "exact", head: true }).eq("analysis_id", id);
  if (error || count === null) throw new Error(`reply count failed: ${error?.code ?? "null_count"}`);
  return count;
}

export async function getReplyAllowance(id: string, token: string | null): Promise<ReplyAllowance | null> {
  const row = await loadPaid(id, token);
  if (!row) return null;
  return computeAllowance(await paidAt(row), await usedCount(id));
}

export type ReplyHelpResult =
  | { ok: true; result: ReplyResult; allowance: ReplyAllowance }
  | { ok: false; error: "not_found" | "used_up" | "expired" | "failed" };

/**
 * 한 번 쓰기. 먼저 사용 기록을 넣고(자리 잡기), 넘치면 지운다. 생성이 실패하면 기록을 지워 횟수를 돌려준다.
 */
export async function spendReplyHelp(id: string, token: string | null, req: ReplyHelpRequest): Promise<ReplyHelpResult> {
  const row = await loadPaid(id, token);
  if (!row || !row.report) return { ok: false, error: "not_found" };
  const paid = await paidAt(row);
  const before = computeAllowance(paid, await usedCount(id));
  if (Date.parse(before.until) <= Date.now()) return { ok: false, error: "expired" };
  if (before.remaining <= 0) return { ok: false, error: "used_up" };

  const { data: slot, error } = await db().from("reply_helps").insert({ analysis_id: id }).select("id").single();
  if (error || !slot) throw new Error(`reply slot failed: ${error?.code ?? "unknown"}`);
  const release = () => db().from("reply_helps").delete().eq("id", slot.id);

  if ((await usedCount(id)) > REPLY_LIMIT) {   // 동시에 여러 번 눌렀을 때
    await release();
    return { ok: false, error: "used_up" };
  }

  try {
    const model = process.env.OPENAI_REPLY_MODEL || process.env.OPENAI_MODEL || undefined;
    const result = await generateReply(row.report, row.summary, req, serverCaller(), model);
    console.info("[reply] done", { id, attempts: result.meta.attempts, failures: result.meta.failures });
    return { ok: true, result: stripMsgIds(result), allowance: computeAllowance(paid, await usedCount(id)) };
  } catch (e) {
    await release();
    console.error("[reply] failed", { id, reason: e instanceof AnalysisFailedError ? e.message : (e as Error)?.name });
    return { ok: false, error: "failed" };
  }
}

