/**
 * 결제 전환 보기: pnpm funnel [일수=7]
 * 단계별 인원(분석 수)과 무료 요약을 본 사람 대비 비율을 보여 준다. 대화 내용은 들어 있지 않다.
 */
import { createClient } from "@supabase/supabase-js";

const days = Number(process.argv[2] ?? 7);
const since = new Date(Date.now() - days * 86400_000).toISOString();
const c = createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, { auth: { persistSession: false } });

const STEPS = [
  ["summary_viewed", "무료 요약 봄"],
  ["paywall_viewed", "결제 안내가 화면에 들어옴"],
  ["checkout_viewed", "결제 페이지 들어옴"],
  ["checkout_opened", "결제창 엶"],
  ["paid", "결제 완료"],
  ["report_viewed", "상세 리포트 봄"],
] as const;

// head 조회는 테이블이 없어도 에러 없이 0을 돌려줘서, 먼저 실제로 한 줄 읽어 확인한다
const probe = await c.from("funnel_events").select("step").limit(1);
if (probe.error) { console.error(`조회 실패 (${probe.error.code}). Supabase SQL Editor에서 supabase/migrations/0003_funnel.sql 을 실행해 주세요.`); process.exit(1); }

const counts = new Map<string, number>();
for (const [step] of STEPS) {
  const { count, error } = await c.from("funnel_events").select("*", { count: "exact", head: true })
    .eq("step", step).gte("created_at", since);
  if (error) { console.error(`조회 실패 (${error.code}). supabase/migrations/0003_funnel.sql 을 적용했는지 확인해 주세요.`); process.exit(1); }
  counts.set(step, count ?? 0);
}
const base = counts.get("summary_viewed") || 0;
console.log(`최근 ${days}일\n`);
for (const [step, label] of STEPS) {
  const n = counts.get(step) ?? 0;
  const pct = base ? `${((n / base) * 100).toFixed(1)}%` : "-";
  console.log(`${label.padEnd(16, "　")} ${String(n).padStart(5)}  ${pct.padStart(6)}`);
}
