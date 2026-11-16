/**
 * 유입 경로별 숫자: 방문 → 분석 시작 → 리포트 결제 / 타로 시작 → 타로 결제.
 * 사용법: pnpm sources [일수=14]   (apps/web/.env.local 의 Supabase 키 사용, 읽기만 함)
 */
import { createClient } from "@supabase/supabase-js";

const days = Number(process.argv[2] ?? 14) || 14;
const since = new Date(Date.now() - days * 86_400_000).toISOString();
const c = createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, { auth: { persistSession: false } });

async function all<T>(table: string, cols: string): Promise<T[]> {
  const out: T[] = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await c.from(table).select(cols).gte("created_at", since).range(from, from + 999);
    if (error) { console.error(`${table}: ${error.message} (마이그레이션 0013 적용 여부 확인)`); return out; }
    out.push(...(data as T[]));
    if (!data || data.length < 1000) return out;
  }
}

const visits = await all<{ source: string; campaign: string | null }>("visits", "source, campaign");
const analyses = await all<{ ref_source: string | null; is_paid: boolean }>("analyses", "ref_source, is_paid");
const tarot = await all<{ ref_source: string | null; is_paid: boolean }>("tarot_readings", "ref_source, is_paid");

type Row = { 방문: number; 분석: number; 리포트결제: number; 타로: number; 타로결제: number };
const rows = new Map<string, Row>();
const row = (k: string) => rows.get(k) ?? (rows.set(k, { 방문: 0, 분석: 0, 리포트결제: 0, 타로: 0, 타로결제: 0 }), rows.get(k)!);
for (const v of visits) row(v.campaign ? `${v.source}/${v.campaign}` : v.source).방문++;
for (const a of analyses) { const r = row(a.ref_source ?? "(직접·검색·기타)"); r.분석++; if (a.is_paid) r.리포트결제++; }
for (const t of tarot) { const r = row(t.ref_source ?? "(직접·검색·기타)"); r.타로++; if (t.is_paid) r.타로결제++; }

console.log(`최근 ${days}일 유입 경로별`);
console.table(Object.fromEntries([...rows].sort((a, b) => b[1].방문 + b[1].분석 + b[1].타로 - (a[1].방문 + a[1].분석 + a[1].타로))));
