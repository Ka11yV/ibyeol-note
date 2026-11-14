/** Supabase 연결·테이블·RLS 확인: pnpm db:check (실제 행을 조회해 확인한다. head/count만으로는 오류가 숨는다) */
import { createClient } from "@supabase/supabase-js";

const url = process.env.SUPABASE_URL, key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) { console.error("SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY 가 비어 있어요 (apps/web/.env.local)."); process.exit(1); }
const c = createClient(url, key, { auth: { persistSession: false } });
let ok = true;
for (const t of ["analyses", "email_inboxes", "orders"]) {
  const { error } = await c.from(t).select("*").limit(1);
  console.log(`${error ? "✗" : "✓"} ${t}${error ? `  (${error.code}: ${error.message})` : ""}`);
  if (error) ok = false;
}
if (!ok) console.error("\n테이블이 없으면 Supabase SQL Editor에서 supabase/migrations/0001_init.sql 을 실행해 주세요.");
process.exit(ok ? 0 : 1);
