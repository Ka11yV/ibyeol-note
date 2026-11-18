import "server-only";
import { db } from "./supabase";

/**
 * 어드민 화면용 숫자. 운영자 쿠키를 확인한 서버 화면에서만 부른다.
 * 대화 원문은 애초에 저장하지 않으므로 여기에도 없다. 접근 토큰·IP 해시는 읽지 않는다.
 */
const KST = 9 * 3600_000;

/** 테스트 결제: 0015에서 표시한 것 + 개발용 결제번호 (0015 실행 전에도 빼지게) */
type OrderLike = { is_test?: boolean | null; provider_payment_id?: string | null };
export const isTestOrder = (o: OrderLike) => !!o.is_test || /^(txn_dev|e2e_)/.test(o.provider_payment_id ?? "");

export type Range = { key: string; label: string; sinceMs: number };

export function parseRange(v: string | undefined, now = Date.now()): Range {
  const mid = (() => { const d = new Date(now + KST); d.setUTCHours(0, 0, 0, 0); return d.getTime() - KST; })();
  if (v === "today") return { key: "today", label: "오늘", sinceMs: mid };
  if (v === "30") return { key: "30", label: "최근 30일", sinceMs: now - 30 * 86400_000 };
  if (v === "90") return { key: "90", label: "최근 90일", sinceMs: now - 90 * 86400_000 };
  return { key: "7", label: "최근 7일", sinceMs: now - 7 * 86400_000 };
}

async function rows<T>(table: string, cols: string, since: string, timeCol = "created_at"): Promise<T[]> {
  const out: T[] = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await db().from(table).select(cols).gte(timeCol, since).range(from, from + 999);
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

export type Step = { label: string; n: number };
export interface Dashboard {
  revenue: number; paid: number; paidReports: number; paidTarot: number;
  analyses: number; tarot: number; visits: number; reviews: number; avgRating: number | null;
  reportFunnel: Step[]; tarotFunnel: Step[];
  tarotExtra: { inapp: number; inappOpen: number; returned: number; retry: number } | null;
  kinds: { label: string; n: number }[];
  sources: { key: string; 방문: number; 분석: number; 타로: number; 결제: number }[];
  buckets: { key: string; 분석: number; 타로: number; 결제: number; 매출: number }[];
  bucketUnit: "day" | "hour";
}

const KIND: Record<string, string> = { reunion: "다시 이어질까", their_heart: "그 사람의 마음", for_me: "나를 위한 카드", custom: "직접 질문" };

export async function getDashboard(range: Range, now = Date.now()): Promise<Dashboard> {
  const since = new Date(range.sinceMs).toISOString();
  type A = { id: string; created_at: string; is_paid: boolean; ref_source: string | null };
  type T = { id: string; created_at: string; is_paid: boolean; preview: unknown; kind: string; ref_source: string | null };
  type O = OrderLike & { amount: number; status: string; paid_at: string | null; analysis_id: string | null; tarot_reading_id: string | null };
  const OCOLS = "amount, status, paid_at, analysis_id, tarot_reading_id, provider_payment_id";

  const [analyses, tarot, orders, visits, reviews] = await Promise.all([
    rows<A>("analyses", "id, created_at, is_paid, ref_source", since),
    rows<T>("tarot_readings", "id, created_at, is_paid, preview, kind, ref_source", since),
    rows<O>("orders", `${OCOLS}, is_test`, since, "paid_at").then(async (r) => r.length ? r : rows<O>("orders", OCOLS, since, "paid_at")),
    rows<{ source: string; campaign: string | null }>("visits", "source, campaign", since),
    rows<{ rating: number }>("reviews", "rating", since),
  ]);
  const paidOrders = orders.filter((o) => o.status === "paid" && !isTestOrder(o));
  const [events, tOrders, tEv] = await Promise.all([
    byIds<{ analysis_id: string; step: string }>("funnel_events", "analysis_id, step", "analysis_id", analyses.map((a) => a.id)),
    byIds<OrderLike & { tarot_reading_id: string }>("orders", "tarot_reading_id, provider_payment_id, is_test", "tarot_reading_id", tarot.map((t) => t.id))
      .then(async (r) => r.length || !tarot.length ? r : byIds<OrderLike & { tarot_reading_id: string }>("orders", "tarot_reading_id, provider_payment_id", "tarot_reading_id", tarot.map((t) => t.id))),
    byIds<{ tarot_id: string; step: string }>("tarot_funnel_events", "tarot_id, step", "tarot_id", tarot.map((t) => t.id)),
  ]);
  const reached = (step: string) => new Set(events.filter((e) => e.step === step).map((e) => e.analysis_id)).size;
  const tStep = (step: string) => new Set(tEv.filter((e) => e.step === step).map((e) => e.tarot_id)).size;
  const opened = new Set(tOrders.map((o) => o.tarot_reading_id)).size;
  const hasTarotEvents = tEv.length > 0;
  // '결제'는 테스트가 아닌 결제 완료 주문이 있는 것만 (테스트 결제·개발용으로 결제 표시만 바꾼 것 제외)
  type L = OrderLike & { analysis_id: string | null; tarot_reading_id: string | null; status: string };
  const LC = "analysis_id, tarot_reading_id, status, provider_payment_id";
  const linkedOrders = async (col: string, ids: string[]) => {
    const r = await byIds<L>("orders", `${LC}, is_test`, col, ids);
    return r.length || !ids.length ? r : byIds<L>("orders", LC, col, ids);
  };
  const linked = [
    ...await linkedOrders("analysis_id", analyses.filter((a) => a.is_paid).map((a) => a.id)),
    ...await linkedOrders("tarot_reading_id", tarot.filter((t) => t.is_paid).map((t) => t.id)),
  ];
  const realIds = new Set(linked.filter((o) => o.status === "paid" && !isTestOrder(o)).flatMap((o) => [o.analysis_id, o.tarot_reading_id]).filter(Boolean));
  const realPaidA = analyses.filter((a) => a.is_paid && realIds.has(a.id));
  const realPaidT = tarot.filter((t) => t.is_paid && realIds.has(t.id));
  const testA = new Set(analyses.filter((a) => !realIds.has(a.id)).map((a) => a.id));
  const testT = new Set(tarot.filter((t) => !realIds.has(t.id)).map((t) => t.id));

  const src = new Map<string, Dashboard["sources"][number]>();
  const s = (k: string) => src.get(k) ?? (src.set(k, { key: k, 방문: 0, 분석: 0, 타로: 0, 결제: 0 }), src.get(k)!);
  for (const v of visits) s(v.campaign ? `${v.source}/${v.campaign}` : v.source).방문++;
  for (const a of analyses) { const r = s(a.ref_source ?? "꼬리표 없음"); r.분석++; if (a.is_paid && !testA.has(a.id)) r.결제++; }
  for (const t of tarot) { const r = s(t.ref_source ?? "꼬리표 없음"); r.타로++; if (t.is_paid && !testT.has(t.id)) r.결제++; }

  const bucketUnit = now - range.sinceMs > 36 * 3600_000 ? "day" : "hour";
  const keyOf = (iso: string) => {
    const d = new Date(new Date(iso).getTime() + KST).toISOString();
    return bucketUnit === "day" ? d.slice(5, 10).replace("-", "/") : `${d.slice(11, 13)}시`;
  };
  const bm = new Map<string, Dashboard["buckets"][number]>();
  const b = (k: string) => bm.get(k) ?? (bm.set(k, { key: k, 분석: 0, 타로: 0, 결제: 0, 매출: 0 }), bm.get(k)!);
  for (const a of analyses) b(keyOf(a.created_at)).분석++;
  for (const t of tarot) b(keyOf(t.created_at)).타로++;
  for (const o of paidOrders) if (o.paid_at) { const r = b(keyOf(o.paid_at)); r.결제++; r.매출 += o.amount; }

  const kindCount = tarot.reduce<Record<string, number>>((m, t) => ((m[t.kind] = (m[t.kind] ?? 0) + 1), m), {});

  return {
    revenue: paidOrders.reduce((x, o) => x + o.amount, 0),
    paid: paidOrders.length,
    paidReports: paidOrders.filter((o) => o.analysis_id).length,
    paidTarot: paidOrders.filter((o) => o.tarot_reading_id).length,
    analyses: analyses.length, tarot: tarot.length, visits: visits.length, reviews: reviews.length,
    avgRating: reviews.length ? reviews.reduce((x, r) => x + r.rating, 0) / reviews.length : null,
    reportFunnel: [
      { label: "분석 시작", n: analyses.length },
      { label: "무료 1장 봄", n: reached("summary_viewed") },
      { label: "결제 안내까지 읽음", n: reached("paywall_viewed") },
      { label: "결제 페이지", n: reached("checkout_viewed") },
      { label: "결제창 엶", n: reached("checkout_opened") },
      { label: "결제 완료", n: realPaidA.length },
    ],
    tarotFunnel: [
      { label: "카드 뽑음", n: tarot.length },
      { label: "무료 풀이 받음", n: tarot.filter((t) => t.preview).length },
      ...(hasTarotEvents ? [{ label: "결제 안내 봄", n: tStep("paywall_viewed") }] : []),
      { label: hasTarotEvents ? "결제 버튼 누름" : "결제창 엶", n: Math.max(tStep("checkout_clicked"), opened) },
      { label: "결제 완료", n: realPaidT.length },
    ],
    tarotExtra: hasTarotEvents
      ? { inapp: tStep("inapp_seen"), inappOpen: tStep("inapp_open_clicked"), returned: tStep("returned_unpaid"), retry: tStep("retry_clicked") }
      : null,
    kinds: Object.entries(kindCount).sort((x, y) => y[1] - x[1]).map(([k, n]) => ({ label: KIND[k] ?? k, n })),
    sources: [...src.values()].sort((x, y) => y.방문 + y.분석 + y.타로 - (x.방문 + x.분석 + x.타로)),
    buckets: [...bm.values()].sort((x, y) => x.key.localeCompare(y.key)),
    bucketUnit,
  };
}

export interface AdminOrder {
  id: string; kind: "리포트" | "타로"; amount: number; status: string;
  createdAt: string; paidAt: string | null; paymentId: string | null; email: string | null; test: boolean;
  /** 실제 낸 돈 (쿠폰 적용 후). null 이면 기록 전 → amount(정가) */
  paidAmount: number | null;
}

export async function getOrders(limit = 100): Promise<AdminOrder[]> {
  const cols = "id, analysis_id, tarot_reading_id, amount, status, created_at, paid_at, provider_payment_id, receipt_email_masked";
  let res = await db().from("orders").select(`${cols}, is_test, paid_amount`).order("created_at", { ascending: false }).limit(limit);
  if (res.error) res = await db().from("orders").select(`${cols}, is_test`).order("created_at", { ascending: false }).limit(limit) as typeof res;
  if (res.error) res = await db().from("orders").select(cols).order("created_at", { ascending: false }).limit(limit) as typeof res;
  const data = res.data;
  return (data ?? []).map((o) => ({
    id: o.id as string, kind: o.tarot_reading_id ? "타로" : "리포트", amount: o.amount as number, status: o.status as string,
    createdAt: o.created_at as string, paidAt: (o.paid_at as string | null) ?? null,
    paymentId: (o.provider_payment_id as string | null) ?? null, email: (o.receipt_email_masked as string | null) ?? null,
    test: isTestOrder(o as OrderLike),
    paidAmount: (o as { paid_amount?: number | null }).paid_amount ?? null,
  }));
}

/** 어드민에서 주문을 테스트로 표시하거나 되돌린다 (0015 실행 후에만 저장된다) */
export async function setOrderTest(id: string, test: boolean): Promise<boolean> {
  const { error } = await db().from("orders").update({ is_test: test }).eq("id", id);
  return !error;
}

export interface AdminReview {
  id: string; kind: "report" | "tarot"; rating: number; comment: string | null; allowPublic: boolean; coupon: boolean | null; createdAt: string;
  /** 사이트에 띄움 (0020 실행 전에는 null) */
  featured: boolean | null;
  /** 무료 쿠폰(0원 결제)으로 받은 결과의 후기 = 체험단 후기 */
  tester: boolean;
}

export async function getReviews(limit = 200): Promise<AdminReview[]> {
  let res = await db().from("reviews").select("id, kind, target_id, rating, comment, allow_public, coupon_issued, featured, created_at")
    .order("created_at", { ascending: false }).limit(limit);
  if (res.error) res = await db().from("reviews").select("id, kind, target_id, rating, comment, allow_public, coupon_issued, created_at")
    .order("created_at", { ascending: false }).limit(limit) as typeof res;
  const rows = (res.data ?? []) as Record<string, unknown>[];
  const testers = await freeTargets(rows.map((r) => ({ kind: r.kind as string, id: r.target_id as string })));
  return rows.map((r) => ({
    id: r.id as string,
    kind: r.kind as "report" | "tarot", rating: r.rating as number, comment: (r.comment as string | null) ?? null,
    allowPublic: !!r.allow_public, coupon: "coupon_issued" in r ? !!r.coupon_issued : null,
    featured: "featured" in r ? !!r.featured : null,
    tester: testers.has(r.target_id as string),
    createdAt: r.created_at as string,
  }));
}

/** 0원(무료 쿠폰)으로 결제된 결과 번호들 — 그 결과의 후기는 '체험단 후기'로 밝힌다 */
export async function freeTargets(targets: { kind: string; id: string }[]): Promise<Set<string>> {
  const out = new Set<string>();
  const reportIds = targets.filter((t) => t.kind === "report").map((t) => t.id);
  const tarotIds = targets.filter((t) => t.kind === "tarot").map((t) => t.id);
  for (const [col, ids] of [["analysis_id", reportIds], ["tarot_reading_id", tarotIds]] as const) {
    if (!ids.length) continue;
    const { data } = await db().from("orders").select(`${col}, paid_amount`).in(col, ids).eq("status", "paid").eq("paid_amount", 0);
    for (const o of (data ?? []) as Record<string, unknown>[]) if (o[col]) out.add(o[col] as string);
  }
  return out;
}

/** 어드민에서 후기를 사이트에 띄우거나 내린다. 공개 동의한 후기만 띄울 수 있다 */
export async function setReviewFeatured(id: string, featured: boolean): Promise<boolean> {
  let q = db().from("reviews").update({ featured }).eq("id", id);
  if (featured) q = q.eq("allow_public", true);
  const { error } = await q;
  return !error;
}
