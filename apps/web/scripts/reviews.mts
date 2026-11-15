/** 후기 보기: pnpm reviews [일수=30] */
import { createClient } from "@supabase/supabase-js";
const days = Number(process.argv[2] ?? 30);
const c = createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, { auth: { persistSession: false } });
const { data, error } = await c.from("reviews").select("kind, rating, comment, allow_public, created_at")
  .gte("created_at", new Date(Date.now() - days * 86400_000).toISOString()).order("created_at", { ascending: false });
if (error) { console.error(`조회 실패 (${error.code}). supabase/migrations/0009_reviews.sql 을 실행해 주세요.`); process.exit(1); }
for (const k of ["report", "tarot"] as const) {
  const rows = data.filter((r) => r.kind === k);
  const avg = rows.length ? (rows.reduce((a, r) => a + r.rating, 0) / rows.length).toFixed(2) : "-";
  console.log(`\n${k === "report" ? "상세 리포트" : "타로"}: ${rows.length}개, 평균 ${avg}점`);
  for (const r of rows) console.log(`  ${"♥".repeat(r.rating)}${"·".repeat(5 - r.rating)} ${r.allow_public ? "[공개 허락]" : ""} ${r.comment ?? ""}`);
}
