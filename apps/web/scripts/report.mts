/**
 * 이별노트 한눈에 보기: 매출 · 결제까지 가는 단계 · 유입 경로 · 일별 추이.
 *
 *   pnpm report            최근 7일
 *   pnpm report 30         최근 30일
 *   pnpm report 오늘        오늘 0시부터 (한국 시간)
 *   pnpm report 16:30      오늘 16시 30분부터 (발표 직후처럼 특정 시각 이후만)
 *
 * 숫자만 센다. 대화 내용·후기 본문·IP 같은 개인을 알아볼 정보는 읽지 않는다. 운영자 테스트도 함께 세어진다.
 */
import { createClient } from "@supabase/supabase-js";

const KST = 9 * 3600_000;
const arg = (process.argv[2] ?? "7").trim();
const now = Date.now();
const kstMidnight = () => { const d = new Date(now + KST); d.setUTCHours(0, 0, 0, 0); return d.getTime() - KST; };

let sinceMs: number; let title: string;
if (/^(오늘|today)$/i.test(arg)) { sinceMs = kstMidnight(); title = "오늘"; }
else if (/^\d{1,2}:\d{2}$/.test(arg)) {
  const [h, m] = arg.split(":").map(Number);
  sinceMs = kstMidnight() + (h * 60 + m) * 60_000; title = `오늘 ${arg} 이후`;
} else { const days = Number(arg) || 7; sinceMs = now - days * 86400_000; title = `최근 ${days}일`; }
const since = new Date(sinceMs).toISOString();

const c = createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, { auth: { persistSession: false } });

async function rows<T>(table: string, cols: string, timeCol = "created_at"): Promise<T[] | null> {
  const out: T[] = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await c.from(table).select(cols).gte(timeCol, since).range(from, from + 999);
    if (error) return null;
    out.push(...(data as T[]));
    if (!data || data.length < 1000) return out;
  }
}
async function byIds<T>(table: string, cols: string, col: string, ids: string[]): Promise<T[]> {
  const out: T[] = [];
  for (let i = 0; i < ids.length; i += 200) {
    const { data } = await c.from(table).select(cols).in(col, ids.slice(i, i + 200));
    out.push(...((data ?? []) as T[]));
  }
  return out;
}

/* ---------- 모양 ---------- */
const B = "\x1b[1m", D = "\x1b[2m", R = "\x1b[0m", ROSE = "\x1b[38;5;168m", GREEN = "\x1b[32m";
const won = (n: number) => `${n.toLocaleString("ko-KR")}원`;
const pct = (a: number, b: number) => (b ? `${Math.round((a / b) * 100)}%` : "-");
const width = (s: string) => [...s].reduce((w, ch) => w + (/[ᄀ-ￜ]/.test(ch) ? 2 : 1), 0);
const pad = (s: string, w: number) => s + " ".repeat(Math.max(0, w - width(s)));
const lpad = (s: string, w: number) => " ".repeat(Math.max(0, w - width(s))) + s;
const bar = (n: number, max: number, w = 24) => {
  const full = max ? Math.round((n / max) * w) : 0;
  return ROSE + "█".repeat(full) + R + D + "·".repeat(w - full) + R;
};
const h1 = (s: string) => console.log(`\n${B}${s}${R}\n${D}${"─".repeat(56)}${R}`);

/** 단계별 막대 + 앞 단계 대비 비율. 가장 많이 빠지는 곳에 표시 */
function funnel(steps: [string, number][]) {
  const max = steps[0]?.[1] ?? 0;
  let worst = -1, worstRate = 2;
  steps.forEach(([, n], i) => {
    if (i === 0) return;
    const prev = steps[i - 1][1];
    if (prev >= 3 && n / prev < worstRate) { worstRate = n / prev; worst = i; }
  });
  steps.forEach(([label, n], i) => {
    const step = i === 0 ? "" : `${D}앞 단계의 ${pct(n, steps[i - 1][1])}${R}`;
    const mark = i === worst ? `  ${ROSE}← 여기서 가장 많이 빠져요${R}` : "";
    console.log(`  ${pad(label, 20)} ${lpad(String(n), 4)}  ${bar(n, max)}  ${lpad(pct(n, max), 4)}  ${step}${mark}`);
  });
}

/* ---------- 데이터 ---------- */
type A = { id: string; created_at: string; is_paid: boolean; ref_source?: string | null };
type T = { id: string; created_at: string; is_paid: boolean; preview: unknown; ai_reading: unknown; kind: string; ref_source?: string | null };
type O = { amount: number; status: string; paid_at: string | null; analysis_id: string | null; tarot_reading_id: string | null };

const analyses = (await rows<A>("analyses", "id, created_at, is_paid, ref_source")) ?? (await rows<A>("analyses", "id, created_at, is_paid")) ?? [];
const tarot = (await rows<T>("tarot_readings", "id, created_at, is_paid, preview, ai_reading, kind, ref_source"))
  ?? (await rows<T>("tarot_readings", "id, created_at, is_paid, preview, ai_reading, kind")) ?? [];
// 테스트 결제(0015의 is_test, 개발용 결제번호)는 매출·결제에서 뺀다
const isTest = (o: { is_test?: boolean | null; provider_payment_id?: string | null }) => !!o.is_test || /^(txn_dev|e2e_)/.test(o.provider_payment_id ?? "");
const allOrders = ((await rows<O & { is_test?: boolean; provider_payment_id?: string | null; paid_amount?: number | null }>("orders", "amount, status, paid_at, analysis_id, tarot_reading_id, provider_payment_id, is_test, paid_amount", "paid_at"))?.map((o) => ({ ...o, amount: o.paid_amount ?? o.amount })))
  ?? (await rows<O & { is_test?: boolean; provider_payment_id?: string | null }>("orders", "amount, status, paid_at, analysis_id, tarot_reading_id, provider_payment_id, is_test", "paid_at"))
  ?? (await rows<O & { provider_payment_id?: string | null }>("orders", "amount, status, paid_at, analysis_id, tarot_reading_id, provider_payment_id", "paid_at")) ?? [];
// 무료 쿠폰(실제 결제 0원)은 결제·전환으로 세지 않는다
const paidOrders = allOrders.filter((o) => o.status === "paid" && !isTest(o) && o.amount > 0);
const couponPaid = allOrders.filter((o) => o.status === "paid" && !isTest(o) && o.amount === 0).length;
const testPaid = allOrders.filter((o) => o.status === "paid" && isTest(o)).length;
const visits = (await rows<{ source: string; campaign: string | null }>("visits", "source, campaign")) ?? [];
const reviews = (await rows<{ kind: string; rating: number }>("reviews", "kind, rating")) ?? [];

const events = await byIds<{ analysis_id: string; step: string }>("funnel_events", "analysis_id, step", "analysis_id", analyses.map((a) => a.id));
const tOrders = await byIds<{ tarot_reading_id: string }>("orders", "tarot_reading_id", "tarot_reading_id", tarot.map((t) => t.id));
// '결제'는 테스트가 아닌 결제 완료 주문이 있는 것만 센다 (테스트 결제·개발용으로 결제 표시만 바꾼 것 제외)
type TO = { analysis_id: string | null; tarot_reading_id: string | null; status: string; is_test?: boolean; provider_payment_id?: string | null; paid_amount?: number | null };
const linkedBy = async (cols: string) => [
  ...await byIds<TO>("orders", cols, "analysis_id", analyses.filter((x) => x.is_paid).map((x) => x.id)),
  ...await byIds<TO>("orders", cols, "tarot_reading_id", tarot.filter((x) => x.is_paid).map((x) => x.id)),
];
let linked = await linkedBy("analysis_id, tarot_reading_id, status, provider_payment_id, is_test, paid_amount");
if (!linked.length) linked = await linkedBy("analysis_id, tarot_reading_id, status, provider_payment_id, is_test");
const realIds = new Set(linked.filter((o) => o.status === "paid" && !isTest(o) && o.paid_amount !== 0).flatMap((o) => [o.analysis_id, o.tarot_reading_id]).filter(Boolean));
for (const x of [...analyses, ...tarot]) x.is_paid = x.is_paid && realIds.has(x.id);
const reached = (step: string) => new Set(events.filter((e) => e.step === step).map((e) => e.analysis_id)).size;

const revenue = paidOrders.reduce((s, o) => s + o.amount, 0);
const paidReports = paidOrders.filter((o) => o.analysis_id).length;
const paidTarot = paidOrders.filter((o) => o.tarot_reading_id).length;

/* ---------- 출력 ---------- */
const fmt = (ms: number) => new Date(ms + KST).toISOString().slice(5, 16).replace("T", " ").replace("-", "/");
console.log(`\n${B}이별노트 리포트${R} · ${title}  ${D}(${fmt(sinceMs)} ~ ${fmt(now)}, 한국 시간)${R}`);

h1("한눈에");
const cards: [string, string][] = [
  ["매출", won(revenue)], ["결제", `${paidOrders.length}건`],
  ["대화 분석", `${analyses.length}건`], ["타로", `${tarot.length}건`],
  ["홍보 링크 방문", `${visits.length}건`], ["후기", `${reviews.length}건`],
];
for (let i = 0; i < cards.length; i += 3) {
  console.log("  " + cards.slice(i, i + 3).map(([k, v]) => `${D}${pad(k, 14)}${R}${B}${pad(v, 10)}${R}`).join("  "));
}
if (paidOrders.length) console.log(`  ${D}리포트 ${paidReports}건 · 타로 ${paidTarot}건${R}`);
if (testPaid) console.log(`  ${D}테스트 결제 ${testPaid}건은 매출에서 뺐어요${R}`);
if (couponPaid) console.log(`  ${D}무료 쿠폰 사용 ${couponPaid}건은 결제·전환에서 뺐어요${R}`);

h1("대화 분석 → 리포트 결제");
if (!analyses.length) console.log(`  ${D}이 기간에 시작한 분석이 없어요${R}`);
else funnel([
  ["분석 시작", analyses.length],
  ["무료 1장 봄", reached("summary_viewed")],
  ["결제 안내까지 읽음", reached("paywall_viewed")],
  ["결제 페이지", reached("checkout_viewed")],
  ["결제창 엶", reached("checkout_opened")],
  ["결제 완료", analyses.filter((a) => a.is_paid).length],
]);

h1("타로 → 깊은 풀이 결제");
if (!tarot.length) console.log(`  ${D}이 기간에 뽑은 타로가 없어요${R}`);
else {
  // 브라우저에서만 알 수 있는 단계 (0014_tarot_funnel.sql 적용 후부터 쌓인다)
  const probe = await c.from("tarot_funnel_events").select("step").limit(1);
  const tEv = probe.error ? null
    : await byIds<{ tarot_id: string; step: string }>("tarot_funnel_events", "tarot_id, step", "tarot_id", tarot.map((t) => t.id));
  const tStep = (step: string) => new Set((tEv ?? []).filter((e) => e.step === step).map((e) => e.tarot_id)).size;
  const opened = new Set(tOrders.map((o) => o.tarot_reading_id)).size;
  const paidT = tarot.filter((t) => t.is_paid).length;
  funnel(tEv ? [
    ["카드 뽑음", tarot.length],
    ["무료 풀이 받음", tarot.filter((t) => t.preview).length],
    ["결제 안내 봄", tStep("paywall_viewed")],
    ["결제 버튼 누름", Math.max(tStep("checkout_clicked"), opened)],
    ["결제 완료", paidT],
  ] : [
    ["카드 뽑음", tarot.length],
    ["무료 풀이 받음", tarot.filter((t) => t.preview).length],
    ["결제창 엶", opened],
    ["결제 완료", paidT],
  ]);
  if (tEv) {
    const inapp = tStep("inapp_seen"), back = tStep("returned_unpaid");
    console.log(`\n  ${D}결제 안내를 앱 안 브라우저로 본 사람${R}  ${inapp}명 (${pct(inapp, tStep("paywall_viewed"))})  ${D}· 그중 '브라우저에서 열기'${R} ${tStep("inapp_open_clicked")}명`);
    console.log(`  ${D}결제 안 하고 돌아온 사람${R}  ${back}명  ${D}· 그중 '다시 결제하기'${R} ${tStep("retry_clicked")}명`);
  } else console.log(`\n  ${D}더 자세한 단계는 supabase/migrations/0014_tarot_funnel.sql 을 실행하면 쌓이기 시작해요${R}`);
  const KIND: Record<string, string> = { reunion: "다시 이어질까", their_heart: "그 사람의 마음", for_me: "나를 위한 카드", custom: "직접 질문" };
  const kinds = Object.entries(tarot.reduce<Record<string, number>>((m, t) => ((m[t.kind] = (m[t.kind] ?? 0) + 1), m), {})).sort((a, b) => b[1] - a[1]);
  console.log(`\n  ${D}많이 고른 질문${R}  ` + kinds.map(([k, n]) => `${KIND[k] ?? k} ${n}`).join(" · "));
}

h1("어디서 왔나");
const src = new Map<string, { 방문: number; 분석: number; 타로: number; 결제: number }>();
const s = (k: string) => src.get(k) ?? (src.set(k, { 방문: 0, 분석: 0, 타로: 0, 결제: 0 }), src.get(k)!);
for (const v of visits) s(v.campaign ? `${v.source}/${v.campaign}` : v.source).방문++;
for (const a of analyses) { const r = s(a.ref_source ?? "꼬리표 없음"); r.분석++; if (a.is_paid) r.결제++; }
for (const t of tarot) { const r = s(t.ref_source ?? "꼬리표 없음"); r.타로++; if (t.is_paid) r.결제++; }
if (!src.size) console.log(`  ${D}기록이 없어요${R}`);
else {
  console.log(`  ${D}${pad("경로", 22)}${lpad("방문", 6)}${lpad("분석", 6)}${lpad("타로", 6)}${lpad("결제", 6)}${R}`);
  for (const [k, v] of [...src].sort((a, b) => b[1].방문 + b[1].분석 + b[1].타로 - (a[1].방문 + a[1].분석 + a[1].타로))) {
    console.log(`  ${pad(k, 22)}${lpad(String(v.방문), 6)}${lpad(String(v.분석), 6)}${lpad(String(v.타로), 6)}${lpad(String(v.결제), 6)}`);
  }
  console.log(`  ${D}'꼬리표 없음' = 주소 직접 입력·검색·utm 없는 링크·운영자 테스트${R}`);
}

/* 일별(여러 날일 때) 또는 시간대별(하루 안일 때) */
const multiDay = now - sinceMs > 36 * 3600_000;
h1(multiDay ? "날짜별" : "시간대별");
const keyOf = (iso: string) => {
  const d = new Date(new Date(iso).getTime() + KST).toISOString();
  return multiDay ? d.slice(5, 10).replace("-", "/") : `${d.slice(11, 13)}시`;
};
const buckets = new Map<string, { 분석: number; 타로: number; 결제: number; 매출: number }>();
const b = (k: string) => buckets.get(k) ?? (buckets.set(k, { 분석: 0, 타로: 0, 결제: 0, 매출: 0 }), buckets.get(k)!);
for (const a of analyses) b(keyOf(a.created_at)).분석++;
for (const t of tarot) b(keyOf(t.created_at)).타로++;
for (const o of paidOrders) if (o.paid_at) { const r = b(keyOf(o.paid_at)); r.결제++; r.매출 += o.amount; }
const maxAct = Math.max(1, ...[...buckets.values()].map((v) => v.분석 + v.타로));
console.log(`  ${D}${pad("", 7)}${lpad("분석", 6)}${lpad("타로", 6)}${lpad("결제", 6)}${lpad("매출", 12)}${R}`);
for (const [k, v] of [...buckets].sort((x, y) => x[0].localeCompare(y[0]))) {
  const money = v.매출 ? GREEN + lpad(won(v.매출), 12) + R : D + lpad("-", 12) + R;
  console.log(`  ${pad(k, 7)}${lpad(String(v.분석), 6)}${lpad(String(v.타로), 6)}${lpad(String(v.결제), 6)}${money}  ${bar(v.분석 + v.타로, maxAct, 16)}`);
}
if (!buckets.size) console.log(`  ${D}기록이 없어요${R}`);

if (reviews.length) {
  const avg = reviews.reduce((x, r) => x + r.rating, 0) / reviews.length;
  h1("후기");
  console.log(`  ${reviews.length}건 · 평균 ★ ${avg.toFixed(1)}  ${D}(본문은 pnpm reviews 로)${R}`);
}
console.log(`\n${D}운영자 테스트도 함께 세어져요. 대화 내용과 개인 정보는 읽지 않아요.${R}\n`);
