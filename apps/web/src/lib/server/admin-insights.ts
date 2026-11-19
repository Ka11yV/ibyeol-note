import "server-only";
import { db } from "./supabase";
import { isTestOrder } from "./admin";
import { getCloudflareDaily, type CfDay } from "./cloudflare-analytics";
import { costKrw, LLM_KIND } from "./llm-usage";

/**
 * 어드민 분석: 개요·퍼널·유입·행동·품질.
 * 모두 합계만 계산한다. 대화 원문은 저장하지 않으므로 없고, 접근 토큰·IP 해시는 읽지 않는다.
 * 시간은 한국 시간 기준으로 묶는다.
 */
const KST = 9 * 3600_000;
const DAY = 86_400_000;

/* ---------------- 기간 ---------------- */

export interface Period { key: string; label: string; from: number; to: number; prevFrom: number; prevTo: number }

const kstMidnight = (ms: number) => { const d = new Date(ms + KST); d.setUTCHours(0, 0, 0, 0); return d.getTime() - KST; };
const ymd = (ms: number) => new Date(ms + KST).toISOString().slice(0, 10);

/** ?range=today|7|30|90 또는 ?from=YYYY-MM-DD&to=YYYY-MM-DD (한국 날짜, to 포함) */
export function parsePeriod(q: { range?: string; from?: string; to?: string }, now = Date.now()): Period {
  const D = /^\d{4}-\d{2}-\d{2}$/;
  if (q.from && q.to && D.test(q.from) && D.test(q.to)) {
    const from = Date.parse(`${q.from}T00:00:00+09:00`), to = Math.min(now, Date.parse(`${q.to}T00:00:00+09:00`) + DAY);
    if (from < to && to - from <= 366 * DAY) return withPrev({ key: "custom", label: `${q.from.slice(5)} ~ ${q.to.slice(5)}`, from, to });
  }
  // 기간을 고르지 않으면 오늘 (어드민에 들어오면 오늘부터 본다)
  if (!q.range || !["7", "30", "90"].includes(q.range)) return withPrev({ key: "today", label: "오늘", from: kstMidnight(now), to: now });
  const days = q.range === "30" ? 30 : q.range === "90" ? 90 : 7;
  return withPrev({ key: String(days), label: `최근 ${days}일`, from: now - days * DAY, to: now });
}
function withPrev(p: Omit<Period, "prevFrom" | "prevTo">): Period {
  const len = p.to - p.from;
  return { ...p, prevFrom: p.from - len, prevTo: p.from };
}

/* ---------------- 읽기 ---------------- */

async function rows<T>(table: string, cols: string, from: number, to: number, timeCol = "created_at"): Promise<T[]> {
  const out: T[] = [];
  for (let off = 0; ; off += 1000) {
    const { data, error } = await db().from(table).select(cols)
      .gte(timeCol, new Date(from).toISOString()).lt(timeCol, new Date(to).toISOString()).range(off, off + 999);
    if (error) return out;
    out.push(...(data as T[]));
    if (!data || data.length < 1000) return out;
  }
}
async function byIds<T>(table: string, cols: string, col: string, ids: string[]): Promise<T[]> {
  const out: T[] = [];
  for (let i = 0; i < ids.length; i += 200) {
    const { data } = await db().from(table).select(cols).in(col, ids.slice(i, i + 200));
    out.push(...((data ?? []) as T[]));
  }
  return out;
}

type Ev = { sid: string; step: string; detail: string; device: Device; source: string | null; created_at: string };
type An = { id: string; created_at: string; is_paid: boolean; status: string; ref_source: string | null; safety_flag: boolean };
type Ta = { id: string; created_at: string; is_paid: boolean; status: string; kind: string; situation: string; preview: unknown; safety_flag: boolean; ref_source: string | null };
type Or = { id: string; amount: number; paid_amount?: number | null; status: string; created_at: string; paid_at: string | null; analysis_id: string | null; tarot_reading_id: string | null; provider_payment_id: string | null; is_test?: boolean };

export type Device = "mobile" | "desktop" | "inapp";
export const DEVICES: Device[] = ["mobile", "desktop", "inapp"];
export const DEVICE_LABEL: Record<Device, string> = { mobile: "휴대폰", desktop: "컴퓨터", inapp: "앱 안 브라우저" };

async function loadEvents(from: number, to: number) { return rows<Ev>("events", "sid, step, detail, device, source, created_at", from, to); }
async function loadAnalyses(from: number, to: number) {
  const r = await rows<An>("analyses", "id, created_at, is_paid, status, ref_source, safety_flag", from, to);
  return r;
}
async function loadTarot(from: number, to: number) {
  return rows<Ta>("tarot_readings", "id, created_at, is_paid, status, kind, situation, preview, safety_flag, ref_source", from, to);
}
/** 무료 쿠폰으로 0원 결제된 주문 (기간 안). 전환·매출에는 넣지 않고 따로 센다 */
const couponCount = new Map<string, number>();
/** 결제 완료된 실제 주문 (테스트 제외 여부 선택). 무료 쿠폰(실제 결제 0원)은 결제로 세지 않는다 */
async function loadPaidOrders(from: number, to: number, includeTests: boolean) {
  const all = await loadPaidOrdersAll(from, to, includeTests);
  couponCount.set(`${from}:${to}:${includeTests}`, all.filter((o) => o.amount === 0).length);
  return all.filter((o) => o.amount > 0);
}
async function loadPaidOrdersAll(from: number, to: number, includeTests: boolean) {
  const cols = "id, amount, status, created_at, paid_at, analysis_id, tarot_reading_id, provider_payment_id";
  let r = await rows<Or>("orders", `${cols}, is_test, paid_amount`, from, to, "paid_at");
  if (!r.length) r = await rows<Or>("orders", `${cols}, is_test`, from, to, "paid_at");
  if (!r.length) r = await rows<Or>("orders", cols, from, to, "paid_at");
  // 매출은 실제 낸 돈 (쿠폰 무료면 0원). 기록이 없던 예전 주문은 정가
  return r.filter((o) => o.status === "paid" && (includeTests || !isTestOrder(o))).map((o) => ({ ...o, amount: o.paid_amount ?? o.amount }));
}

type Us = { kind: string; model: string; input_tokens: number; cached_tokens: number; output_tokens: number; created_at: string };
async function loadUsage(from: number, to: number) {
  return rows<Us>("llm_usage", "kind, model, input_tokens, cached_tokens, output_tokens, created_at", from, to);
}

/** 방문 기록(events)이 처음 쌓인 시각. 이 전에는 방문을 셀 수 없다 */
let firstEventAt: { at: number | null; checked: number } = { at: null, checked: 0 };
export async function trackingStart(): Promise<number | null> {
  if (firstEventAt.at !== null || Date.now() - firstEventAt.checked < 60_000) return firstEventAt.at;
  const { data } = await db().from("events").select("created_at").order("created_at", { ascending: true }).limit(1);
  firstEventAt = { at: data?.[0] ? Date.parse(data[0].created_at as string) : null, checked: Date.now() };
  return firstEventAt.at;
}
export const fmtKst = (ms: number) => new Date(ms + KST).toISOString().slice(5, 16).replace("T", " ").replace("-", "/");

/* ---------------- 공통 계산 ---------------- */

export interface Step { key: string; label: string; n: number }
export interface DropSummary { from: string; to: string; lost: number; rate: number }

/** 앞 단계 3명 이상인 곳 중 가장 많이 빠지는 구간 */
export function biggestDrop(steps: Step[]): DropSummary | null {
  let best: DropSummary | null = null;
  for (let i = 1; i < steps.length; i++) {
    const a = steps[i - 1].n, b = steps[i].n;
    if (a < 3) continue;
    const rate = 1 - b / a;
    if (!best || rate > best.rate) best = { from: steps[i - 1].label, to: steps[i].label, lost: a - b, rate };
  }
  return best;
}

const pctDelta = (cur: number, prev: number) => (prev ? (cur - prev) / prev : cur ? null : 0);

/** 세션(탭) 단위로 단계별 도달 수 */
function sessionsBy(evs: Ev[]) {
  const sids = new Map<string, { device: Device; source: string; steps: Set<string>; first: number }>();
  for (const e of evs) {
    const t = new Date(e.created_at).getTime();
    const s = sids.get(e.sid) ?? { device: e.device, source: e.source ?? "꼬리표 없음", steps: new Set<string>(), first: t };
    s.steps.add(e.step === "read_depth" ? `read_${e.detail}` : e.step);
    if (e.step === "method_next") s.steps.add(`method_${e.detail}`);
    if (e.step === "tour_step") s.steps.add(`tour_${e.detail}`);
    if (e.step === "note_page") s.steps.add(`note_${e.detail}`);
    if (e.step === "submit" && e.detail) s.steps.add(`submit_${e.detail}`);
    if (e.source && s.source === "꼬리표 없음") s.source = e.source;
    s.first = Math.min(s.first, t);
    sids.set(e.sid, s);
  }
  return sids;
}

/** 분석 쪽 전체 여정: 방문부터 결제 페이지까지는 세션 기준, 결제 완료는 같은 기간의 실제 결제 수 */
export const JOURNEY: { key: string; label: string; any?: string[] }[] = [
  { key: "visit", label: "사이트 방문" },
  { key: "analyze_view", label: "분석 시작 화면" },
  { key: "tour_3", label: "예시 리포트 3장까지 봄" },
  { key: "tour_through", label: "예시 다 보고 / 건너뛰고 다음", any: ["tour_done", "tour_skip"] },
  { key: "method_next", label: "방법 고르고 다음" },
  { key: "file_or_email", label: "파일·메일 화면", any: ["upload_view", "email_view"] },
  { key: "parse_ok", label: "대화 읽기 성공" },
  { key: "me_selected", label: "'나' 고름" },
  { key: "submit", label: "분석 요청" },
  { key: "free_view", label: "무료 1장 봄" },
  { key: "note_2", label: "넘겨서 2장까지 봄" },
  { key: "note_3", label: "잠긴 장 목록까지 봄" },
  { key: "continue_click", label: "'이어서 읽기' 누름" },
  { key: "checkout_view", label: "결제 페이지" },
];
/** 타로(무료 미끼) → 대화 분석: 같은 탭에서 이어진 단계 */
export const TAROT_BRIDGE = [
  { key: "tarot_view", label: "타로 첫 화면" },
  { key: "tarot_draw", label: "카드 뽑음" },
  { key: "tarot_result_view", label: "타로 결과 봄" },
  { key: "tarot_to_analyze", label: "'내 대화로 알아보기' 누름" },
  { key: "analyze_view", label: "분석 시작 화면" },
  { key: "file_or_email", label: "파일·메일 화면", any: ["upload_view", "email_view"] },
  { key: "submit", label: "분석 요청" },
  { key: "free_view", label: "무료 1장 봄" },
  { key: "checkout_view", label: "결제 페이지" },
];
/** 방법별: 파일 올리기 / 메일로 보내기 */
export const UPLOAD_JOURNEY = [
  { key: "method_upload", label: "파일 올리기 고름" },
  { key: "upload_view", label: "파일 화면" },
  { key: "file_selected", label: "파일 고름" },
  { key: "parse_ok", label: "대화 읽기 성공" },
  { key: "submit_upload", label: "분석 요청" },
];
export const EMAIL_JOURNEY = [
  { key: "method_email", label: "메일 보내기 고름" },
  { key: "inbox_created", label: "일회용 주소 받음" },
  { key: "inbox_copied", label: "주소 복사" },
  { key: "mail_receiving", label: "메일 도착" },
  { key: "mail_received", label: "이 기기로 가져옴" },
  { key: "parse_ok", label: "대화 읽기 성공" },
  { key: "submit_email", label: "분석 요청" },
];
export const TAROT_JOURNEY: { key: string; label: string }[] = [
  { key: "tarot_view", label: "타로 화면" },
  { key: "tarot_draw", label: "카드 뽑음" },
  { key: "tarot_paywall", label: "결제 안내 봄" },
  { key: "tarot_pay_click", label: "결제 버튼 누름" },
];

function journeyCounts(sessions: ReturnType<typeof sessionsBy>, def: { key: string; label: string; any?: string[] }[], filter?: (s: { device: Device; source: string; steps: Set<string> }) => boolean) {
  const list = [...sessions.values()].filter((s) => !filter || filter(s));
  return def.map((d) => ({
    key: d.key, label: d.label,
    n: list.filter((s) => (d.any ?? [d.key]).some((k) => s.steps.has(k))).length,
  }));
}

/* ---------------- 개요 ---------------- */

export interface DayPoint { date: string; label: string; 방문: number | null; 분석: number; 타로: number; 결제: number; 매출: number; 비용: number; 순이익: number; 페이지뷰?: number }
export interface Kpi { key: string; label: string; value: number; prev: number; delta: number | null; format: "count" | "won" | "pct"; signed?: boolean; lowerIsBetter?: boolean }

export interface ProfitRow { feature: string; 매출: number; 무료비용: number; 유료비용: number; 순이익: number }

export interface Overview {
  kpis: Kpi[];
  days: DayPoint[];
  drop: DropSummary | null;
  hasEvents: boolean;
  cloudflare: boolean;
  deviceShare: { device: Device; label: string; n: number }[];
  profit: ProfitRow[];
  costByKind: { label: string; cost: number; calls: number }[];
  usageTracked: boolean;
  /** 방문 기록이 기간 중간에 시작됐으면 그 시각 (그 전 방문은 셀 수 없음) */
  visitsSince: number | null;
}

function dayKeys(from: number, to: number): string[] {
  const out: string[] = [];
  for (let d = kstMidnight(from); d < to; d += DAY) out.push(ymd(d));
  return out;
}

export async function getOverview(p: Period, includeTests = false): Promise<Overview> {
  const [ev, an, ta, or, pev, pan, pta, por, cf, us, pus] = await Promise.all([
    loadEvents(p.from, p.to), loadAnalyses(p.from, p.to), loadTarot(p.from, p.to), loadPaidOrders(p.from, p.to, includeTests),
    loadEvents(p.prevFrom, p.prevTo), loadAnalyses(p.prevFrom, p.prevTo), loadTarot(p.prevFrom, p.prevTo), loadPaidOrders(p.prevFrom, p.prevTo, includeTests),
    getCloudflareDaily(p.from, p.to), loadUsage(p.from, p.to), loadUsage(p.prevFrom, p.prevTo),
  ]);
  // 방문을 세기 시작한 시각: Cloudflare면 측정이 처음 잡힌 날(UTC 날짜 0시), 아니면 이 사이트의 첫 탭 기록
  const cfFirst = cf?.filter((d) => d.visits > 0).map((d) => Date.parse(`${d.date}T00:00:00Z`)).sort((a, b) => a - b)[0];
  const started = cf ? (cfFirst ?? null) : await trackingStart();
  // 방문 기록이 기간 안에서(또는 아직) 시작됐으면: 그 전 방문은 0이 아니라 '알 수 없음'
  const partial = started === null || started > p.from;
  const cost = (u: Us[]) => Math.round(u.reduce((x, r) => x + costKrw(r), 0));
  const visits = (e: Ev[]) => e.filter((x) => x.step === "visit").length;
  const free = (e: Ev[]) => new Set(e.filter((x) => x.step === "free_view").map((x) => x.sid)).size;
  const rev = (o: Or[]) => o.reduce((s, x) => s + x.amount, 0);
  const cfVisits = cf ? cf.reduce((s, d) => s + d.visits, 0) : null;

  const cur = { v: cfVisits ?? visits(ev), a: an.length, t: ta.length, f: free(ev), p: or.length, r: rev(or), c: cost(us) };
  const prv = { v: visits(pev), a: pan.length, t: pta.length, f: free(pev), p: por.length, r: rev(por), c: cost(pus) };
  const conv = (x: typeof cur) => (x.a + x.t ? x.p / (x.a + x.t) : 0);
  const k = (key: string, label: string, value: number, prev: number, format: Kpi["format"] = "count"): Kpi =>
    ({ key, label, value, prev, delta: format === "pct" ? (value - prev) : pctDelta(value, prev), format });
  const src = cf ? "Cloudflare, " : "";
  const visitsKpi: Kpi = partial
    ? { key: "visits", label: started ? `방문 (${src}${fmtKst(started).slice(0, 5)}부터 집계)` : "방문 (집계 전)", value: cur.v, prev: 0, delta: null, format: "count" }
    : k("visits", cfVisits !== null ? "방문 (Cloudflare)" : "방문", cur.v, prv.v);

  const days = new Map<string, DayPoint>(dayKeys(p.from, p.to).map((d) => [d, { date: d, label: d.slice(5).replace("-", "/"), 방문: 0, 분석: 0, 타로: 0, 결제: 0, 매출: 0, 비용: 0, 순이익: 0 }]));
  const at = (iso: string) => days.get(ymd(new Date(iso).getTime()));
  for (const e of ev) if (e.step === "visit") { const d = at(e.created_at); if (d) d.방문 = (d.방문 ?? 0) + 1; }
  // 기록 시작 전 날짜는 선을 끊는다 (0으로 그리면 방문이 없었던 것처럼 보임)
  if (cf) for (const c of cf) { const d = days.get(c.date); if (d) { d.방문 = c.visits; d.페이지뷰 = c.pageviews; } }
  if (partial) for (const d of days.values()) if (started === null || Date.parse(`${d.date}T00:00:00+09:00`) + DAY <= started) d.방문 = null;
  for (const a of an) { const d = at(a.created_at); if (d) d.분석++; }
  for (const t of ta) { const d = at(t.created_at); if (d) d.타로++; }
  for (const o of or) if (o.paid_at) { const d = at(o.paid_at); if (d) { d.결제++; d.매출 += o.amount; } }
  for (const u of us) { const d = at(u.created_at); if (d) d.비용 += costKrw(u); }
  for (const d of days.values()) { d.비용 = Math.round(d.비용); d.순이익 = d.매출 - d.비용; }

  // 기능별 손익: 매출 − (무료로 보여 준 AI 비용 + 결제 뒤 AI 비용)
  const feat = (f: "report" | "tarot") => {
    const uf = us.filter((u) => LLM_KIND[u.kind]?.feature === f);
    const freeC = Math.round(uf.filter((u) => !LLM_KIND[u.kind]?.paid).reduce((x, r) => x + costKrw(r), 0));
    const paidC = Math.round(uf.filter((u) => LLM_KIND[u.kind]?.paid).reduce((x, r) => x + costKrw(r), 0));
    const sales = rev(or.filter((o) => (f === "report" ? o.analysis_id : o.tarot_reading_id)));
    return { feature: f === "report" ? "대화 분석·리포트" : "타로", 매출: sales, 무료비용: freeC, 유료비용: paidC, 순이익: sales - freeC - paidC };
  };
  const byKind = new Map<string, { cost: number; calls: number }>();
  for (const u of us) { const x = byKind.get(u.kind) ?? { cost: 0, calls: 0 }; x.cost += costKrw(u); x.calls++; byKind.set(u.kind, x); }

  const sessions = sessionsBy(ev);
  const steps = journeyCounts(sessions, JOURNEY);
  const dev = new Map<Device, number>();
  for (const s of sessions.values()) dev.set(s.device, (dev.get(s.device) ?? 0) + 1);

  return {
    kpis: [
      visitsKpi,
      k("analyses", "분석 시작", cur.a, prv.a),
      k("tarot", "타로", cur.t, prv.t),
      { ...k("paid", "결제 (쿠폰 제외)", cur.p, prv.p) },
      { key: "coupon", label: "무료 쿠폰 사용", value: couponCount.get(`${p.from}:${p.to}:${includeTests}`) ?? 0, prev: couponCount.get(`${p.prevFrom}:${p.prevTo}:${includeTests}`) ?? 0, delta: null, format: "count" as const },
      k("revenue", "매출", cur.r, prv.r, "won"),
      { ...k("cost", "AI 비용", cur.c, prv.c, "won"), lowerIsBetter: true },
      { ...k("profit", "순이익 (매출 − AI 비용)", cur.r - cur.c, prv.r - prv.c, "won"), signed: true },
      k("conv", "결제 전환율 (분석·타로 대비)", conv(cur), conv(prv), "pct"),
    ],
    days: [...days.values()],
    drop: biggestDrop(steps),
    hasEvents: ev.length > 0,
    cloudflare: !!cf,
    deviceShare: DEVICES.map((d) => ({ device: d, label: DEVICE_LABEL[d], n: dev.get(d) ?? 0 })),
    profit: [feat("report"), feat("tarot")],
    costByKind: [...byKind].map(([k, v]) => ({ label: LLM_KIND[k]?.label ?? k, cost: Math.round(v.cost), calls: v.calls })).sort((a, b) => b.cost - a.cost),
    usageTracked: us.length > 0,
    visitsSince: partial ? started : null,
  };
}

/* ---------------- 퍼널 ---------------- */

export interface FunnelData {
  journey: Step[];
  journeyPaid: number;
  upload: Step[];
  tarotBridge: Step[];
  email: Step[];
  mailFails: { reason: string; n: number }[];
  inboxExpired: number;
  byDevice: { device: Device; label: string; steps: Step[] }[];
  bySource: { source: string; steps: Step[] }[];
  report: Step[];
  tarot: Step[];
  tarotByDevice: { device: Device; label: string; steps: Step[] }[];
  tarotExtra: { inapp: number; inappOpen: number; returned: number; retry: number } | null;
  parseFails: { reason: string; n: number }[];
  submitFails: { reason: string; n: number }[];
  hasEvents: boolean;
}

const PARSE_FAIL: Record<string, string> = {
  partial: "대화 일부만 올림 (나뉜 파일 중 하나)",
  empty: "대화를 찾지 못함 (카톡 파일 아님)", too_big: "파일이 너무 큼", worker_crash: "읽다가 멈춤", no_chat: "대화가 사라짐(새로고침 등)",
};
const MAIL_FAIL: Record<string, string> = { no_attachment: "첨부 파일 없음", take_error: "가져오기 실패", processing: "처리 실패", unknown: "알 수 없음" };
const SUBMIT_FAIL: Record<string, string> = { limit: "하루 3번 제한", busy: "전체 요청 많음", error: "서버 오류" };

export async function getFunnels(p: Period, includeTests = false): Promise<FunnelData> {
  const [ev, an, ta, or] = await Promise.all([loadEvents(p.from, p.to), loadAnalyses(p.from, p.to), loadTarot(p.from, p.to), loadPaidOrders(p.from, p.to, includeTests)]);
  const sessions = sessionsBy(ev);

  // 서버 기록 기준 (분석 번호로 묶인 단계)
  const fe = await byIds<{ analysis_id: string; step: string }>("funnel_events", "analysis_id, step", "analysis_id", an.map((a) => a.id));
  const reached = (s: string) => new Set(fe.filter((e) => e.step === s).map((e) => e.analysis_id)).size;
  const paidA = new Set(or.map((o) => o.analysis_id).filter(Boolean));
  const paidT = new Set(or.map((o) => o.tarot_reading_id).filter(Boolean));
  const tOrders = await byIds<{ tarot_reading_id: string }>("orders", "tarot_reading_id", "tarot_reading_id", ta.map((t) => t.id));
  const tEv = await byIds<{ tarot_id: string; step: string }>("tarot_funnel_events", "tarot_id, step", "tarot_id", ta.map((t) => t.id));
  const tStep = (s: string) => new Set(tEv.filter((e) => e.step === s).map((e) => e.tarot_id)).size;

  const count = (step: string) => {
    const m = new Map<string, number>();
    for (const e of ev) if (e.step === step) m.set(e.detail || "unknown", (m.get(e.detail || "unknown") ?? 0) + 1);
    return m;
  };
  const sources = [...new Set([...sessions.values()].map((s) => s.source))];

  return {
    journey: journeyCounts(sessions, JOURNEY),
    journeyPaid: [...paidA].length,
    upload: journeyCounts(sessions, UPLOAD_JOURNEY, (s) => s.steps.has("method_upload")),
    tarotBridge: journeyCounts(sessions, TAROT_BRIDGE, (s) => s.steps.has("tarot_view") || s.steps.has("tarot_result_view")),
    email: journeyCounts(sessions, EMAIL_JOURNEY, (s) => s.steps.has("method_email")),
    mailFails: [...count("mail_failed")].map(([k, n]) => ({ reason: MAIL_FAIL[k] ?? k, n })).sort((a, b) => b.n - a.n),
    inboxExpired: new Set(ev.filter((e) => e.step === "inbox_expired").map((e) => e.sid)).size,
    byDevice: DEVICES.map((d) => ({ device: d, label: DEVICE_LABEL[d], steps: journeyCounts(sessions, JOURNEY, (s) => s.device === d) })),
    bySource: sources.map((src) => ({ source: src, steps: journeyCounts(sessions, JOURNEY, (s) => s.source === src) }))
      .sort((a, b) => b.steps[0].n - a.steps[0].n).slice(0, 6),
    report: [
      { key: "start", label: "분석 시작", n: an.length },
      { key: "summary", label: "무료 1장 봄", n: reached("summary_viewed") },
      { key: "paywall", label: "결제 안내까지 읽음", n: reached("paywall_viewed") },
      { key: "checkout", label: "결제 페이지", n: reached("checkout_viewed") },
      { key: "opened", label: "결제창 엶", n: reached("checkout_opened") },
      { key: "paid", label: "결제 완료 (쿠폰 제외)", n: an.filter((a) => paidA.has(a.id)).length },
    ],
    tarot: [
      { key: "draw", label: "카드 뽑음", n: ta.length },
      { key: "preview", label: "무료 풀이 받음", n: ta.filter((t) => t.preview).length },
      ...(tEv.length ? [{ key: "paywall", label: "결제 안내 봄", n: tStep("paywall_viewed") }] : []),
      { key: "click", label: "결제 버튼 누름", n: Math.max(tStep("checkout_clicked"), new Set(tOrders.map((o) => o.tarot_reading_id)).size) },
      { key: "paid", label: "결제 완료 (쿠폰 제외)", n: ta.filter((t) => paidT.has(t.id)).length },
    ],
    tarotByDevice: DEVICES.map((d) => ({ device: d, label: DEVICE_LABEL[d], steps: journeyCounts(sessions, TAROT_JOURNEY, (s) => s.device === d) })),
    tarotExtra: tEv.length ? { inapp: tStep("inapp_seen"), inappOpen: tStep("inapp_open_clicked"), returned: tStep("returned_unpaid"), retry: tStep("retry_clicked") } : null,
    parseFails: [...count("parse_fail"), ...(count("parse_partial").size ? [["partial", [...count("parse_partial").values()].reduce((x, y) => x + y, 0)] as [string, number]] : [])]
      .map(([k, n]) => ({ reason: PARSE_FAIL[k] ?? k, n })).sort((a, b) => b.n - a.n),
    submitFails: [...count("submit_fail")].map(([k, n]) => ({ reason: SUBMIT_FAIL[k] ?? k, n })).sort((a, b) => b.n - a.n),
    hasEvents: ev.length > 0,
  };
}

/* ---------------- 유입 ---------------- */

export interface SourceRow { source: string; 방문: number; 분석: number; 타로: number; 결제: number; 매출: number; 전환율: number }
export interface SourcesData {
  rows: SourceRow[];
  daily: Record<string, string | number>[];
  series: string[];
  landing: { page: string; n: number }[];
  visitsSince: number | null;
}
const LANDING: Record<string, string> = { home: "메인", analyze: "분석 시작", tarot: "타로", guide: "심리 노트", sample: "리포트 예시", result: "결과 화면", checkout: "결제", policy: "약관·방침", other: "기타" };

export async function getSources(p: Period, includeTests = false): Promise<SourcesData> {
  const [ev, an, ta, or, utm] = await Promise.all([
    loadEvents(p.from, p.to), loadAnalyses(p.from, p.to), loadTarot(p.from, p.to), loadPaidOrders(p.from, p.to, includeTests),
    rows<{ source: string; campaign: string | null; created_at: string }>("visits", "source, campaign, created_at", p.from, p.to),
  ]);
  const NONE = "꼬리표 없음";
  const m = new Map<string, SourceRow>();
  const r = (k: string) => m.get(k) ?? (m.set(k, { source: k, 방문: 0, 분석: 0, 타로: 0, 결제: 0, 매출: 0, 전환율: 0 }), m.get(k)!);
  const visitEv = ev.filter((e) => e.step === "visit");
  if (visitEv.length) for (const e of visitEv) r(e.source ?? NONE).방문++;
  else for (const v of utm) r(v.campaign ? `${v.source}/${v.campaign}` : v.source).방문++;
  const aSrc = new Map(an.map((a) => [a.id, a.ref_source ?? NONE]));
  const tSrc = new Map(ta.map((t) => [t.id, t.ref_source ?? NONE]));
  for (const a of an) r(a.ref_source ?? NONE).분석++;
  for (const t of ta) r(t.ref_source ?? NONE).타로++;
  // 결제의 유입 경로: 결제한 분석·타로가 기간 밖에서 시작됐으면 그 기록을 따로 읽는다
  const missA = or.map((o) => o.analysis_id).filter((id): id is string => !!id && !aSrc.has(id));
  const missT = or.map((o) => o.tarot_reading_id).filter((id): id is string => !!id && !tSrc.has(id));
  for (const a of await byIds<{ id: string; ref_source: string | null }>("analyses", "id, ref_source", "id", missA)) aSrc.set(a.id, a.ref_source ?? NONE);
  for (const t of await byIds<{ id: string; ref_source: string | null }>("tarot_readings", "id, ref_source", "id", missT)) tSrc.set(t.id, t.ref_source ?? NONE);
  for (const o of or) {
    const src = (o.analysis_id && aSrc.get(o.analysis_id)) || (o.tarot_reading_id && tSrc.get(o.tarot_reading_id)) || NONE;
    const x = r(src); x.결제++; x.매출 += o.amount;
  }
  const list = [...m.values()].map((x) => ({ ...x, 전환율: x.분석 + x.타로 ? x.결제 / (x.분석 + x.타로) : 0 }))
    .sort((a, b) => b.매출 - a.매출 || b.방문 + b.분석 + b.타로 - (a.방문 + a.분석 + a.타로));

  // 날짜별 방문 (상위 4개 경로 + 그 밖)
  const top = list.filter((x) => x.방문 > 0).slice(0, 4).map((x) => x.source);
  const series = [...top, "그 밖"];
  const days = new Map<string, Record<string, string | number>>(dayKeys(p.from, p.to).map((d) => [d, { date: d, label: d.slice(5).replace("-", "/"), ...Object.fromEntries(series.map((s) => [s, 0])) }]));
  const bump = (iso: string, src: string) => {
    const d = days.get(ymd(new Date(iso).getTime())); if (!d) return;
    const key = top.includes(src) ? src : "그 밖"; d[key] = (d[key] as number) + 1;
  };
  if (visitEv.length) for (const e of visitEv) bump(e.created_at, e.source ?? NONE);
  else for (const v of utm) bump(v.created_at, v.campaign ? `${v.source}/${v.campaign}` : v.source);

  const land = new Map<string, number>();
  for (const e of visitEv) land.set(e.detail, (land.get(e.detail) ?? 0) + 1);
  const started = await trackingStart();
  return {
    visitsSince: started === null || started > p.from ? started : null,
    rows: list, daily: [...days.values()], series,
    landing: [...land].map(([k, n]) => ({ page: LANDING[k] ?? k, n })).sort((a, b) => b.n - a.n),
  };
}

/* ---------------- 행동 ---------------- */

export interface BehaviorData {
  readDepth: { mark: string; n: number; rate: number }[];
  freeViews: number;
  heat: number[][];          // [요일 0=월 .. 6=일][시 0..23] 방문 수
  heatPaid: number[][];
  tarotKinds: { label: string; n: number; paid: number; rate: number }[];
  tarotSituations: { label: string; n: number; paid: number; rate: number }[];
  timeToPay: { bucket: string; n: number }[];
  hasEvents: boolean;
}
const KIND: Record<string, string> = { reunion: "다시 이어질까", their_heart: "그 사람의 마음", for_me: "나를 위한 카드", custom: "직접 질문" };
const SITUATION: Record<string, string> = { broke_up: "헤어졌어요", no_contact: "연락이 끊겼어요", blocked: "차단당했어요", dating: "만나는 중" };

export async function getBehavior(p: Period, includeTests = false): Promise<BehaviorData> {
  const [ev, ta, or] = await Promise.all([loadEvents(p.from, p.to), loadTarot(p.from, p.to), loadPaidOrders(p.from, p.to, includeTests)]);
  const free = new Set(ev.filter((e) => e.step === "free_view").map((e) => e.sid));
  const depth = (m: string) => new Set(ev.filter((e) => e.step === "read_depth" && e.detail === m && free.has(e.sid)).map((e) => e.sid)).size;
  const heat = Array.from({ length: 7 }, () => Array(24).fill(0) as number[]);
  const heatPaid = Array.from({ length: 7 }, () => Array(24).fill(0) as number[]);
  const cell = (iso: string) => { const d = new Date(new Date(iso).getTime() + KST); return [(d.getUTCDay() + 6) % 7, d.getUTCHours()] as const; };
  for (const e of ev) if (e.step === "visit") { const [w, h] = cell(e.created_at); heat[w][h]++; }
  for (const o of or) if (o.paid_at) { const [w, h] = cell(o.paid_at); heatPaid[w][h]++; }

  const paidT = new Set(or.map((o) => o.tarot_reading_id).filter(Boolean));
  const group = (key: (t: Ta) => string, names: Record<string, string>) => {
    const g = new Map<string, { n: number; paid: number }>();
    for (const t of ta) { const k = key(t); const x = g.get(k) ?? { n: 0, paid: 0 }; x.n++; if (paidT.has(t.id)) x.paid++; g.set(k, x); }
    return [...g].map(([k, v]) => ({ label: names[k] ?? k, ...v, rate: v.n ? v.paid / v.n : 0 })).sort((a, b) => b.n - a.n);
  };

  // 결제까지 걸린 시간: 분석·타로를 시작한 때부터 결제 완료까지
  const starts = new Map<string, number>();
  const aIds = or.map((o) => o.analysis_id).filter((x): x is string => !!x);
  const tIds = or.map((o) => o.tarot_reading_id).filter((x): x is string => !!x);
  for (const a of await byIds<{ id: string; created_at: string }>("analyses", "id, created_at", "id", aIds)) starts.set(a.id, Date.parse(a.created_at));
  for (const t of await byIds<{ id: string; created_at: string }>("tarot_readings", "id, created_at", "id", tIds)) starts.set(t.id, Date.parse(t.created_at));
  const B = [["10분 안", 10], ["1시간 안", 60], ["하루 안", 1440], ["하루 넘게", Infinity]] as const;
  const ttp = B.map(([b]) => ({ bucket: b, n: 0 }));
  for (const o of or) {
    const s = starts.get(o.analysis_id ?? o.tarot_reading_id ?? ""); if (!s || !o.paid_at) continue;
    const min = (Date.parse(o.paid_at) - s) / 60_000;
    ttp[B.findIndex(([, lim]) => min <= lim)].n++;
  }

  return {
    readDepth: ["25", "50", "75", "100"].map((m) => ({ mark: `${m}%`, n: depth(m), rate: free.size ? depth(m) / free.size : 0 })),
    freeViews: free.size,
    heat, heatPaid,
    tarotKinds: group((t) => t.kind, KIND),
    tarotSituations: group((t) => t.situation, SITUATION),
    timeToPay: ttp,
    hasEvents: ev.length > 0,
  };
}

/* ---------------- 품질 ---------------- */

export interface QualityData {
  daily: { label: string; 분석: number; 실패: number; 실패율: number; 타로실패: number }[];
  failRate: number; tarotFailRate: number;
  resultTime: { median: number | null; p90: number | null; n: number };
  safety: { analyses: number; tarot: number };
  parseFailRate: number | null;
  ratings: { label: string; avg: number | null; n: number }[];
  ratingDist: { star: string; n: number }[];
}

export async function getQuality(p: Period): Promise<QualityData> {
  const [ev, an, ta, rv] = await Promise.all([
    loadEvents(p.from, p.to), loadAnalyses(p.from, p.to), loadTarot(p.from, p.to),
    rows<{ rating: number; created_at: string }>("reviews", "rating, created_at", p.from, p.to),
  ]);
  const days = new Map(dayKeys(p.from, p.to).map((d) => [d, { label: d.slice(5).replace("-", "/"), 분석: 0, 실패: 0, 실패율: 0, 타로실패: 0 }]));
  for (const a of an) { const d = days.get(ymd(Date.parse(a.created_at))); if (d) { d.분석++; if (a.status === "failed") d.실패++; } }
  for (const t of ta) { const d = days.get(ymd(Date.parse(t.created_at))); if (d && t.status === "failed") d.타로실패++; }
  for (const d of days.values()) d.실패율 = d.분석 ? d.실패 / d.분석 : 0;

  // 결과까지 걸린 시간: 같은 탭에서 '분석 요청' → '무료 1장 봄'
  const sub = new Map<string, number>(), view = new Map<string, number>();
  for (const e of ev) {
    const t = Date.parse(e.created_at);
    if (e.step === "submit") sub.set(e.sid, Math.min(sub.get(e.sid) ?? t, t));
    if (e.step === "free_view") view.set(e.sid, Math.min(view.get(e.sid) ?? t, t));
  }
  const secs = [...sub].map(([sid, t]) => (view.get(sid) ?? 0) - t).filter((x) => x > 0 && x < 30 * 60_000).map((x) => x / 1000).sort((a, b) => a - b);
  const q = (r: number) => (secs.length ? Math.round(secs[Math.min(secs.length - 1, Math.floor(r * secs.length))]) : null);

  const selected = new Set(ev.filter((e) => e.step === "file_selected").map((e) => e.sid)).size;
  const failed = new Set(ev.filter((e) => e.step === "parse_fail").map((e) => e.sid)).size;

  const weeks = new Map<string, { sum: number; n: number }>();
  for (const r of rv) {
    const d = new Date(Date.parse(r.created_at) + KST); const monday = new Date(d); monday.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7));
    const k = monday.toISOString().slice(5, 10).replace("-", "/");
    const w = weeks.get(k) ?? { sum: 0, n: 0 }; w.sum += r.rating; w.n++; weeks.set(k, w);
  }

  return {
    daily: [...days.values()],
    failRate: an.length ? an.filter((a) => a.status === "failed").length / an.length : 0,
    tarotFailRate: ta.length ? ta.filter((t) => t.status === "failed").length / ta.length : 0,
    resultTime: { median: q(0.5), p90: q(0.9), n: secs.length },
    safety: { analyses: an.filter((a) => a.safety_flag).length, tarot: ta.filter((t) => t.safety_flag).length },
    parseFailRate: selected ? failed / selected : null,
    ratings: [...weeks].sort().map(([k, w]) => ({ label: `${k} 주`, avg: w.n ? Math.round((w.sum / w.n) * 10) / 10 : null, n: w.n })),
    ratingDist: [5, 4, 3, 2, 1].map((s) => ({ star: `★${s}`, n: rv.filter((r) => r.rating === s).length })),
  };
}

/** 최근 파일 읽기 진단 (숫자와 형식 모양만) */
export interface ParseDiagRow {
  created_at: string; device: Device; file_kind: string; files: number; parts: number; total_kb: number; messages: number;
  range_days: number; saved_gap_days: number | null; unparsed: number; odd_lines: number; odd_shape: string | null; truncated: boolean;
}
export async function getParseDiagnostics(p: Period, limit = 50): Promise<ParseDiagRow[]> {
  const { data } = await db().from("parse_diagnostics")
    .select("created_at, device, file_kind, files, parts, total_kb, messages, range_days, saved_gap_days, unparsed, odd_lines, odd_shape, truncated")
    .gte("created_at", new Date(p.from).toISOString()).lt("created_at", new Date(p.to).toISOString())
    .order("created_at", { ascending: false }).limit(limit);
  return (data ?? []) as ParseDiagRow[];
}

export type { CfDay };
