/**
 * 개발 전용: 결제 없이 상세 리포트 화면을 확인하려고 is_paid를 바꾼다.
 * 사용법: pnpm dev:mark-paid <analysisId> [--unpaid]
 */
import { createClient } from "@supabase/supabase-js";

if (process.env.NODE_ENV === "production" || process.env.VERCEL_ENV === "production") {
  console.error("운영 환경에서는 실행할 수 없어요."); process.exit(1);
}
const [id, flag] = process.argv.slice(2);
if (!id) { console.error("사용법: pnpm dev:mark-paid <analysisId> [--unpaid]"); process.exit(1); }
const c = createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, { auth: { persistSession: false } });
const { data, error } = await c.from("analyses").update({ is_paid: flag !== "--unpaid" }).eq("id", id).select("id, is_paid");
if (error || !data?.length) { console.error("실패:", error?.message ?? "해당 ID 없음"); process.exit(1); }
console.log(data[0]);
