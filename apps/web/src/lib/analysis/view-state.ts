/**
 * DB 행 → 화면 상태. 스키마를 바꾸지 않고 기존 status 값으로 두 단계를 표현한다.
 *
 *   status      summary  is_paid  report  → 화면
 *   analyzing   없음     -        -       무료 요약 만드는 중
 *   failed      없음     -        -       무료 요약 실패
 *   ready       있음     false    -       요약 + 결제 안내 (reportState: locked)
 *   ready       있음     true     없음    결제 완료, 브라우저가 대화를 보내야 시작 (waiting)
 *   analyzing   있음     true     없음    상세 분석 중 (running)
 *   failed      있음     true     없음    상세 분석 실패, 다시 시도 가능 (failed)
 *   ready       있음     true     있음    리포트 (ready)
 */
import type { Goal, PreviewT, ReportT, StoredSummaryT, SummaryT } from "./schema";

export type ReportState = "locked" | "waiting" | "running" | "failed" | "ready";
type Dims = { anxiety: number; avoidance: number };

export interface DerivedView {
  status: "pending" | "analyzing" | "ready" | "failed";
  reportState: ReportState;
  summary: SummaryT | null;
  report: ReportT | null;
  dimensions: { me: Dims; partner: Dims } | null;
  reuniteMode: boolean;
  /** 결제 안내용 (결제 전에만) */
  preview: PreviewT | null;
  goal: Goal | null;
}

export function deriveView(row: {
  status: "pending" | "analyzing" | "ready" | "failed";
  isPaid: boolean;
  summary: StoredSummaryT | null;
  report: ReportT | null;
}): DerivedView {
  const { summary: stored, report: storedReport, isPaid } = row;
  if (!stored) {
    return { status: row.status, reportState: "locked", summary: null, report: null, dimensions: null, reuniteMode: false, preview: null, goal: null };
  }
  const report = isPaid && storedReport ? storedReport : null;
  const reportState: ReportState = !isPaid ? "locked"
    : report ? "ready"
    : row.status === "analyzing" ? "running"
    : row.status === "failed" ? "failed"
    : "waiting";

  // 화면용 요약에서는 저장용 부가 필드를 뺀다
  const { dimensions: summaryDims, mode, preview, goal, ...summary } = stored;
  const reportDims = storedReport?.me?.dimensions && storedReport?.partner?.dimensions
    ? { me: storedReport.me.dimensions, partner: storedReport.partner.dimensions } : null;

  return {
    status: "ready",
    reportState,
    summary,
    report,
    dimensions: reportDims ?? summaryDims ?? null,
    reuniteMode: (storedReport?.mode ?? mode) === "reunite",
    preview: reportState === "locked" ? preview ?? null : null,
    goal: goal ?? (mode === "reunite" ? "reunite" : null),
  };
}
