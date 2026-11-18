import "server-only";
import { stripMsgIds } from "../strip-msg-ids";
import type { ChatStats } from "@reconnect/analyzer";
import { AnalysisFailedError, generateAnalysis, generateSummary, SUMMARY_MODEL_DEFAULT } from "../analysis/generate";
import { serverCaller } from "./llm-usage";
import type { AnalyzeRequest, Goal, PreviewT, ReportT, StoredSummaryT, SummaryT } from "../analysis/schema";
import { deriveView, STUCK_AFTER_MS, type ReportState } from "../analysis/view-state";
import { db } from "./supabase";
import { isUuid, newAccessToken, verifyToken } from "./token";

type Dims = { anxiety: number; avoidance: number };
export type AnalysisStatus = "pending" | "analyzing" | "ready" | "failed";

/**
 * 클라이언트로 내려보내는 형태. report는 is_paid일 때만 채운다 (명세 8)
 * status는 무료 요약 기준이다. 결제 뒤 상세 분석의 진행은 reportState로 따로 알린다.
 */
export interface AnalysisView {
  id: string;
  status: AnalysisStatus;
  reportState: ReportState;
  isPaid: boolean;
  safetyFlag: boolean;
  stats: ChatStats | null;
  summary: SummaryT | null;
  report: ReportT | null;
  /** 요약 화면용 애착 두 축 (결제 전에도 보여 줌) */
  dimensions: { me: Dims; partner: Dims } | null;
  /** '다시 만나고 싶어요'로 분석했는지 (결제 전 안내 문구에 씀) */
  reuniteMode: boolean;
  /** 결제 안내용 예고편 (결제 전에만) */
  preview: PreviewT | null;
  goal: Goal | null;
  createdAt: string;
  expiresAt: string;
}

/** 유입 경로 남기기 (마이그레이션 0013 전이면 조용히 건너뜀) */
export async function tagRefSource(table: "analyses" | "tarot_readings", id: string, ref: string): Promise<void> {
  try { await db().from(table).update({ ref_source: ref }).eq("id", id); } catch { /* 측정 실패는 무시 */ }
}

export async function createAnalysis(req: AnalyzeRequest, clientIpHash: string, fingerprint: string | null = null, refSource: string | null = null, via: "upload" | "email" = "upload"): Promise<{ id: string; token: string }> {
  const { token, hash } = newAccessToken();
  const row: Record<string, unknown> = {
    token_hash: hash, status: "analyzing", analyzing_since: new Date().toISOString(), source: via, stats: req.stats,
    safety_flag: req.clientSafetyFlag, client_ip_hash: clientIpHash,
  };
  let { data, error } = await db().from("analyses")
    .insert(fingerprint ? { ...row, chat_fingerprint: fingerprint } : row).select("id").single();
  // 지문 칸이 아직 없으면(마이그레이션 0007 전) 지문 없이 저장한다
  if (error && fingerprint && (error.code === "PGRST204" || error.code === "42703")) {
    ({ data, error } = await db().from("analyses").insert(row).select("id").single());
  }
  if (error || !data) throw new Error(`insert failed: ${error?.code ?? "unknown"}`);
  if (refSource) await tagRefSource("analyses", data.id as string, refSource);
  return { id: data.id as string, token };
}

/**
 * 같은 대화로 이미 만든 결과가 있으면(만료·삭제·실패 제외) 그 결과를 연다.
 * 토큰은 해시만 저장하므로 예전 토큰을 돌려줄 수 없어 새 토큰을 발급한다 → 예전 링크는 더 이상 열리지 않는다.
 * 지문 칸이 아직 없으면(마이그레이션 전) null을 돌려 평소처럼 새로 분석한다.
 */
export async function reuseByFingerprint(fingerprint: string): Promise<{ id: string; token: string } | null> {
  const { data, error } = await db().from("analyses")
    .select("id")
    .eq("chat_fingerprint", fingerprint)
    .in("status", ["pending", "analyzing", "ready"])
    .neq("token_hash", DELETED)
    .gt("expires_at", new Date().toISOString())
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error || !data) return null;
  const { token, hash } = newAccessToken();
  const { data: rotated, error: uErr } = await db().from("analyses")
    .update({ token_hash: hash }).eq("id", data.id).neq("token_hash", DELETED).select("id");
  if (uErr || !rotated?.length) return null;
  return { id: data.id as string, token };
}

/**
 * 결제 전 무료 요약 (작은 모델). req(마스킹된 구간 포함)는 이 함수의 메모리에만 있고 DB에는 결과만 저장한다.
 * 로그에는 id·시도 횟수·실패 사유만 남긴다.
 */
export async function runSummary(id: string, req: AnalyzeRequest): Promise<void> {
  try {
    const model = process.env.OPENAI_SUMMARY_MODEL || SUMMARY_MODEL_DEFAULT;
    const { summary, safetyFlag, meta } = await generateSummary(req, serverCaller(), model);
    const { error } = await db()
      .from("analyses")
      .update({ status: "ready", analyzing_since: null, summary, safety_flag: safetyFlag })
      .eq("id", id)
      .neq("token_hash", DELETED);   // 분석 도중 사용자가 삭제했다면 결과를 저장하지 않는다
    if (error) throw new Error(`update failed: ${error.code}`);
    console.info("[summary] ready", { id, ...meta });
  } catch (e) {
    const reason = e instanceof AnalysisFailedError ? e.reason : (e as Error)?.name;
    console.error("[summary] failed", { id, reason });
    await db().from("analyses").update({ status: "failed", analyzing_since: null }).eq("id", id).neq("token_hash", DELETED);
  }
}

export type StartReportResult = "started" | "not_found" | "not_paid" | "busy";

/**
 * 결제가 확인된 분석의 상세 분석을 시작할 자리를 잡는다.
 * 브라우저가 결제 후 가린 대화를 다시 보내야 시작된다 (서버에는 대화를 저장하지 않으므로).
 * 조건부 update로 한 번만 잡히게 한다: 결제됨 · 리포트 없음 · 요약 있음 · 진행 중 아님(ready 또는 실패 후 재시도).
 */
export async function claimReport(id: string, token: string | null): Promise<StartReportResult> {
  if (!isUuid(id)) return "not_found";
  const { data } = await db().from("analyses").select("token_hash, is_paid, report, summary, status, analyzing_since")
    .eq("id", id).gt("expires_at", new Date().toISOString()).maybeSingle();
  if (!data || data.token_hash === DELETED || !verifyToken(token, data.token_hash)) return "not_found";
  if (!data.is_paid) return "not_paid";
  if (data.report || !data.summary) return "busy";
  // 진행 중이어도 STUCK_AFTER_MS 넘게 멈춰 있으면(서버가 도중에 꺼진 경우) 다시 잡을 수 있다
  const staleBefore = new Date(Date.now() - STUCK_AFTER_MS).toISOString();
  const { data: claimed, error } = await db().from("analyses")
    .update({ status: "analyzing", analyzing_since: new Date().toISOString() })
    .eq("id", id).eq("is_paid", true).is("report", null).not("summary", "is", null)
    .or(`status.in.(ready,failed),and(status.eq.analyzing,analyzing_since.lt.${staleBefore}),and(status.eq.analyzing,analyzing_since.is.null)`)
    .neq("token_hash", DELETED)
    .select("id");
  if (error) throw new Error(`claim failed: ${error.code}`);
  return claimed?.length ? "started" : "busy";
}

/**
 * 결제 후 상세 분석 (코딩 → 사례 개념화). 끝나면 요약도 상세 분석의 것으로 바꾼다
 * (무료 요약은 대화 일부만 본 첫인상이라, 리포트와 어긋나지 않게).
 * 실패하면 status=failed로 두고 요약은 남긴다 → 화면에서 다시 시도할 수 있다.
 */
export async function runReport(id: string, req: AnalyzeRequest): Promise<void> {
  try {
    // 결제 전에 보여 준 앞 장들(preview)과 목적(goal)은 리포트가 끝난 뒤에도 남긴다 → 1·2장을 계속 읽을 수 있고, 리포트가 2장을 이어 쓴다
    const { data: before } = await db().from("analyses").select("summary").eq("id", id).maybeSingle();
    const prev = (before?.summary ?? null) as StoredSummaryT | null;
    const { output, safetyFlag, meta } = await generateAnalysis(req, serverCaller(), prev?.preview ?? null);
    const summary: StoredSummaryT = {
      ...output.summary,
      dimensions: { me: output.report.me.dimensions, partner: output.report.partner.dimensions },
      mode: output.report.mode,
      ...(prev?.goal ? { goal: prev.goal } : {}),
      ...(prev?.preview ? { preview: prev.preview } : {}),
    };
    const { error } = await db()
      .from("analyses")
      .update({ status: "ready", analyzing_since: null, summary, report: output.report, safety_flag: safetyFlag })
      .eq("id", id)
      .neq("token_hash", DELETED);
    if (error) throw new Error(`update failed: ${error.code}`);
    console.info("[report] ready", { id, ...meta });
  } catch (e) {
    const reason = e instanceof AnalysisFailedError ? e.reason : (e as Error)?.name;
    console.error("[report] failed", { id, reason });
    await db().from("analyses").update({ status: "failed", analyzing_since: null }).eq("id", id).neq("token_hash", DELETED);
  }
}

/** 토큰이 맞지 않으면 null (→ 404). 존재 여부도 구분하지 않는다 */
export async function getAnalysisView(id: string, token: string | null): Promise<AnalysisView | null> {
  if (!isUuid(id)) return null;
  const { data, error } = await db()
    .from("analyses")
    .select("id, token_hash, status, is_paid, safety_flag, stats, summary, report, created_at, expires_at, analyzing_since")
    .eq("id", id)
    .gt("expires_at", new Date().toISOString())
    .maybeSingle();
  if (error || !data || !verifyToken(token, data.token_hash)) return null;
  const v = deriveView({
    status: data.status, isPaid: data.is_paid, summary: data.summary as StoredSummaryT | null, report: data.report as ReportT | null,
    analyzingSince: data.analyzing_since,
  });
  return {
    id: data.id,
    status: v.status,
    reportState: v.reportState,
    isPaid: data.is_paid,
    safetyFlag: data.safety_flag,
    stats: data.stats,
    // 문장 속 메시지 번호(m117 등)는 사용자에게 뜻이 없어 지운다 (근거 칸의 번호는 그대로)
    summary: stripMsgIds(v.summary),
    report: stripMsgIds(v.report),
    dimensions: v.dimensions,
    reuniteMode: v.reuniteMode,
    preview: stripMsgIds(v.preview),
    goal: v.goal,
    createdAt: data.created_at,
    expiresAt: data.expires_at,
  };
}

/** 토큰 자리에 넣는 값 — 어떤 토큰의 해시와도 같을 수 없다 (hex 64자가 아님) */
export const DELETED = "deleted";

/**
 * 결과 즉시 삭제 (명세 3-3 "지금 삭제").
 * 내용(통계·요약·리포트)과 접근 토큰은 즉시 지우고, 빈 행(IP 해시·생성 시각)은 하루 뒤 만료되게 둔다.
 * 행을 바로 지우면 '분석 → 삭제'를 반복해 요청 횟수 제한을 우회할 수 있기 때문이다.
 * 만료된 행은 정리 작업(M7)이 완전히 지운다. 주문 기록도 그때 cascade로 함께 지워진다.
 */
export async function deleteAnalysis(id: string, token: string | null): Promise<boolean> {
  if (!isUuid(id)) return false;
  const { data } = await db().from("analyses").select("token_hash").eq("id", id).maybeSingle();
  if (!data || data.token_hash === DELETED || !verifyToken(token, data.token_hash)) return false;
  const { error } = await db().from("analyses").update({
    token_hash: DELETED, stats: null, summary: null, report: null, safety_flag: false, chat_fingerprint: null,
    expires_at: new Date(Date.now() + 24 * 3600_000).toISOString(),
  }).eq("id", id);
  if (error) throw new Error(`delete failed: ${error.code}`);
  return true;
}
