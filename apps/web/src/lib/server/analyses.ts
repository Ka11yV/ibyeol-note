import "server-only";
import type { ChatStats } from "@reconnect/analyzer";
import { AnalysisFailedError, generateAnalysis } from "../analysis/generate";
import { createOpenAICaller } from "../analysis/openai-client";
import type { AnalyzeRequest, ReportT, SummaryT } from "../analysis/schema";
import { db } from "./supabase";
import { isUuid, newAccessToken, verifyToken } from "./token";

type Dims = { anxiety: number; avoidance: number };
export type AnalysisStatus = "pending" | "analyzing" | "ready" | "failed";

/** 클라이언트로 내려보내는 형태. report는 is_paid일 때만 채운다 (명세 8) */
export interface AnalysisView {
  id: string;
  status: AnalysisStatus;
  isPaid: boolean;
  safetyFlag: boolean;
  stats: ChatStats | null;
  summary: SummaryT | null;
  report: ReportT | null;
  /** 요약 화면용 애착 두 축 (결제 전에도 보여 줌) */
  dimensions: { me: Dims; partner: Dims } | null;
  /** '다시 만나고 싶어요'로 분석했는지 (결제 전 안내 문구에 씀) */
  reuniteMode: boolean;
  createdAt: string;
  expiresAt: string;
}

export async function createAnalysis(req: AnalyzeRequest, clientIpHash: string): Promise<{ id: string; token: string }> {
  const { token, hash } = newAccessToken();
  const { data, error } = await db()
    .from("analyses")
    .insert({
      token_hash: hash, status: "analyzing", source: "upload", stats: req.stats,
      safety_flag: req.clientSafetyFlag, client_ip_hash: clientIpHash,
    })
    .select("id")
    .single();
  if (error || !data) throw new Error(`insert failed: ${error?.code ?? "unknown"}`);
  return { id: data.id as string, token };
}

/**
 * 백그라운드 분석. req(마스킹된 구간 포함)는 이 함수의 메모리에만 있고 DB에는 결과만 저장한다.
 * 로그에는 id·시도 횟수·실패 사유만 남긴다.
 */
export async function runAnalysis(id: string, req: AnalyzeRequest): Promise<void> {
  try {
    const { output, safetyFlag, meta } = await generateAnalysis(req, createOpenAICaller());
    const { error } = await db()
      .from("analyses")
      .update({ status: "ready", summary: output.summary, report: output.report, safety_flag: safetyFlag })
      .eq("id", id)
      .neq("token_hash", DELETED);   // 분석 도중 사용자가 삭제했다면 결과를 저장하지 않는다
    if (error) throw new Error(`update failed: ${error.code}`);
    console.info("[analysis] ready", { id, ...meta });
  } catch (e) {
    const reason = e instanceof AnalysisFailedError ? e.reason : (e as Error)?.name;
    console.error("[analysis] failed", { id, reason });
    await db().from("analyses").update({ status: "failed" }).eq("id", id).neq("token_hash", DELETED);
  }
}

/** 토큰이 맞지 않으면 null (→ 404). 존재 여부도 구분하지 않는다 */
export async function getAnalysisView(id: string, token: string | null): Promise<AnalysisView | null> {
  if (!isUuid(id)) return null;
  const { data, error } = await db()
    .from("analyses")
    .select("id, token_hash, status, is_paid, safety_flag, stats, summary, report, created_at, expires_at")
    .eq("id", id)
    .gt("expires_at", new Date().toISOString())
    .maybeSingle();
  if (error || !data || !verifyToken(token, data.token_hash)) return null;
  return {
    id: data.id,
    status: data.status,
    isPaid: data.is_paid,
    safetyFlag: data.safety_flag,
    stats: data.stats,
    summary: data.status === "ready" ? data.summary : null,
    report: data.is_paid && data.status === "ready" ? data.report : null,
    dimensions: data.status === "ready" && data.report?.me?.dimensions && data.report?.partner?.dimensions
      ? { me: data.report.me.dimensions, partner: data.report.partner.dimensions } : null,
    reuniteMode: data.report?.mode === "reunite",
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
    token_hash: DELETED, stats: null, summary: null, report: null, safety_flag: false,
    expires_at: new Date(Date.now() + 24 * 3600_000).toISOString(),
  }).eq("id", id);
  if (error) throw new Error(`delete failed: ${error.code}`);
  return true;
}
