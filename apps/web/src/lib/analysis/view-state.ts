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
 *
 * analyzing인데 analyzing_since가 STUCK_AFTER_MS보다 오래됐으면(서버가 분석 도중 꺼짐) failed로 본다.
 * 무료 요약은 '다시 하기', 상세 분석은 '다시 시도'가 보인다. 실제 행은 정리 작업(maintenance)이 failed로 바꾼다.
 */
import type { Goal, PreviewT, ReportT, StoredSummaryT, SummaryT } from "./schema";

/** 이보다 오래 '분석 중'이면 멈춘 것으로 본다 (상세 분석은 재시도 포함 보통 2~5분) */
export const STUCK_AFTER_MS = 15 * 60_000;

export type ReportState = "locked" | "waiting" | "running" | "failed" | "ready";
type Dims = { anxiety: number; avoidance: number };

export interface DerivedView {
  status: "pending" | "analyzing" | "ready" | "failed";
  reportState: ReportState;
  summary: SummaryT | null;
  report: ReportT | null;
  dimensions: { me: Dims; partner: Dims } | null;
  reuniteMode: boolean;
  /** 노트의 앞 장들. 결제 전에는 2장 끝을 자른 것, 결제 후에는 전체 (예전 형식은 결제 전에만) */
  preview: PreviewT | null;
  goal: Goal | null;
}

export function deriveView(row: {
  status: "pending" | "analyzing" | "ready" | "failed";
  isPaid: boolean;
  summary: StoredSummaryT | null;
  report: ReportT | null;
  analyzingSince?: string | null;
}, now = Date.now()): DerivedView {
  const { summary: stored, report: storedReport, isPaid } = row;
  const stuck = row.status === "analyzing"
    && (!row.analyzingSince || now - Date.parse(row.analyzingSince) > STUCK_AFTER_MS)
    && row.analyzingSince !== undefined;
  const status = stuck ? "failed" : row.status;
  if (!stored) {
    return { status, reportState: "locked", summary: null, report: null, dimensions: null, reuniteMode: false, preview: null, goal: null };
  }
  const report = isPaid && storedReport ? storedReport : null;
  const reportState: ReportState = !isPaid ? "locked"
    : report ? "ready"
    : status === "analyzing" ? "running"
    : status === "failed" ? "failed"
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
    preview: !preview ? null : reportState === "locked" ? lockPreview(preview) : preview.cycle ? preview : null,
    goal: goal ?? (mode === "reunite" ? "reunite" : null),
  };
}

/**
 * 결제 전 화면에 보낼 앞 장들. 자르는 글은 브라우저로 아예 보내지 않는다 (흐리게 깔면 페이지 소스에서 다 읽히므로).
 * - 새 형식(1장 있음): 1장과 2장의 해석은 통째로, 2장 끝 문장(turn)만 앞부분(turnLead)으로
 * - 예전 형식: 해석(reading)을 첫 문장과 둘째 문장의 앞 일부만
 */
export function lockPreview(p: PreviewT): PreviewT {
  if (p.cycle) {
    const { turn, ...rest } = p;
    return turn ? { ...rest, turnLead: turnLead(turn) } : rest;
  }
  const { reading, ...rest } = p;
  if (!reading) return rest;
  return { ...rest, readingLead: readingLead(reading) };
}

/** 2장 끝 문장: 첫 문장은 보이고, 둘째 문장은 실제 말을 인용하기 직전·직후 즈음에서 끊는다 */
export function turnLead(text: string): string {
  const t = text.replace(/\s+/g, " ").trim();
  const end = t.search(/[.?!。](\s|$)/);
  const first = end >= 0 ? t.slice(0, end + 1) : "";
  const after = end >= 0 ? t.slice(end + 1).trim() : t;
  if (!after) return cutAtSpace(t, Math.round(t.length * 0.6));
  // 따옴표로 인용한 말이 있으면 그 인용(이어진 인용 하나까지)은 보여 주고, 바로 뒤 두 어절에서 끊는다
  const q = after.match(/^[^'"‘“]*['"‘“][^'"’”]{2,60}['"’”](?:[^'"‘“\s]{0,3}\s?['"‘“][^'"’”]{2,60}['"’”])?/);
  const tail = q ? after.slice(q[0].length).split(" ").filter(Boolean).slice(0, 2).join(" ") : "";
  const cut = q && q[0].length < after.length - 4
    ? q[0] + (/^\s/.test(after.slice(q[0].length)) ? " " : "") + tail
    : cutAtSpace(after, Math.max(12, Math.round(after.length * 0.55)));
  return `${first} ${cut}`.trim().replace(/[,.\s]+$/, "");
}

export function readingLead(text: string): string {
  const t = text.replace(/\s+/g, " ").trim();
  const end = t.search(/[.?!。](\s|$)/);
  const first = end >= 0 ? t.slice(0, end + 1) : t;
  const after = end >= 0 ? t.slice(end + 1).trim() : "";
  // 첫 문장이 너무 길면 그 안에서 자른다
  if (!after || first.length > 90) return cutAtSpace(first, Math.min(first.length - 1, 70));
  return `${first} ${cutAtSpace(after, Math.min(after.length - 1, Math.max(12, Math.round(after.length * 0.3))))}`;
}

function cutAtSpace(s: string, n: number): string {
  const i = s.lastIndexOf(" ", n);
  return s.slice(0, i > n * 0.5 ? i : n).replace(/[,\s]+$/, "");
}
