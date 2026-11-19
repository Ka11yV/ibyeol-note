/**
 * 어드민: 개요 · 퍼널 · 유입 · 행동 · 품질 · 주문 · 후기. 운영자 쿠키가 있는 브라우저에서만 열린다(없으면 /owner 로).
 * 대화 원문은 저장하지 않으므로 여기서도 볼 수 없다. 접근 토큰·IP 해시는 화면에 내보내지 않는다.
 */
import Link from "next/link";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath, revalidateTag } from "next/cache";
import { Download } from "lucide-react";
import { AppShell } from "@/components/app/app-shell";
import { ProfitChart, RateLine, RevenueChart, SourcesChart, TrendChart } from "@/components/admin/charts";
import { Card, Funnel, HBars, Heatmap, Kpi, MiniTable, pct, SegmentFunnel, signCls, signedWon, won } from "@/components/admin/blocks";
import { isOwnerRequest, OWNER_COOKIE } from "@/lib/server/owner";
import { getOrders, getReviews, setOrderTest, setReviewFeatured } from "@/lib/server/admin";
import { DEVICE_LABEL, getBehavior, getFunnels, getOverview, getParseDiagnostics, getQuality, getSources, parsePeriod, type Period } from "@/lib/server/admin-insights";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";
export const revalidate = 0;

type Q = { tab?: string; range?: string; from?: string; to?: string; tests?: string; f?: string; q?: string; st?: string };

const TABS = [
  { key: "overview", label: "개요" }, { key: "funnel", label: "퍼널" }, { key: "sources", label: "유입" },
  { key: "behavior", label: "행동" }, { key: "quality", label: "품질" }, { key: "orders", label: "주문" }, { key: "reviews", label: "후기" },
];
const RANGES = [{ key: "today", label: "오늘" }, { key: "7", label: "7일" }, { key: "30", label: "30일" }, { key: "90", label: "90일" }];
const kst = (iso: string) => new Date(new Date(iso).getTime() + 9 * 3600_000).toISOString().slice(5, 16).replace("T", " ").replace("-", "/");

/** 현재 조건을 유지한 채 일부만 바꾼 주소 */
function href(q: Q, patch: Partial<Q>) {
  const next = { ...q, ...patch };
  const p = new URLSearchParams();
  for (const [k, v] of Object.entries(next)) if (v) p.set(k, v);
  return `/owner/admin?${p}`;
}

function Chips({ items, active, to }: { items: { key: string; label: string }[]; active: string; to: (k: string) => string }) {
  return (
    <div className="no-scrollbar flex gap-2 overflow-x-auto">
      {items.map((t) => (
        <Link key={t.key} href={to(t.key)} aria-current={t.key === active ? "page" : undefined}
          className={cn("flex h-9 shrink-0 items-center rounded-full px-4 text-[14px] transition-colors",
            t.key === active ? "bg-foreground font-semibold text-background" : "text-secondary-foreground ring-1 ring-inset ring-border hover:bg-muted")}>
          {t.label}
        </Link>
      ))}
    </div>
  );
}

function Csv({ q, type }: { q: Q; type: string }) {
  const p = new URLSearchParams({ type, ...(q.range ? { range: q.range } : {}), ...(q.from ? { from: q.from, to: q.to ?? "" } : {}), ...(q.tests ? { tests: q.tests } : {}) });
  return (
    <a href={`/api/owner/export?${p}`} className="flex shrink-0 items-center gap-1 rounded-full px-3 py-1.5 text-xs text-muted-foreground ring-1 ring-border hover:bg-muted">
      <Download className="size-3.5" strokeWidth={1.75} aria-hidden />CSV
    </a>
  );
}

function NoEvents() {
  return (
    <p className="rounded-xl bg-muted/60 px-4 py-3 text-[13px] leading-5 text-muted-foreground">
      방문부터 이어지는 단계 기록은 0016_events.sql 을 실행하고 배포한 뒤부터 쌓여요. 그 전 기간은 비어 보여요.
    </p>
  );
}

/* ---------------- 탭: 개요 ---------------- */
async function Overview({ p, tests }: { p: Period; tests: boolean }) {
  const o = await getOverview(p, tests);
  const prevLabel = p.key === "today" ? "어제 같은 시간" : "직전 같은 기간";
  const totalDev = o.deviceShare.reduce((s, d) => s + d.n, 0);
  return (
    <div className="flex flex-col gap-4">
      {o.drop && (
        <div className="flex flex-col gap-1 rounded-2xl bg-[oklch(0.96_0.02_20)] p-5 ring-1 ring-primary/20">
          <span className="text-xs font-semibold text-primary">이번 기간 가장 큰 이탈</span>
          <p className="text-[16px] leading-7">
            <b className="font-semibold">{o.drop.from}</b> → <b className="font-semibold">{o.drop.to}</b> 사이에서 {pct(o.drop.rate)}({o.drop.lost}명)가 떠났어요.
            <Link href="?tab=funnel" className="ml-1 text-sm text-primary underline underline-offset-4">퍼널 보기</Link>
          </p>
        </div>
      )}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
        {o.kpis.map((k) => <Kpi key={k.key} label={k.label} value={k.value} delta={k.delta} format={k.format} prevLabel={prevLabel} signed={k.signed} lowerIsBetter={k.lowerIsBetter} />)}
      </div>
      <Card title="날짜별 순이익" sub={`매출 − AI 비용. 이익은 초록, 손해는 빨강${o.usageTracked ? "" : " · AI 비용은 0017_llm_usage.sql 실행·배포 뒤부터 쌓여요"}`}>
        <ProfitChart data={o.days} />
      </Card>
      <div className="grid gap-4 md:grid-cols-[1.4fr_1fr]">
        <Card title="기능별 손익" sub="무료 비용 = 결제 없이 보고 떠나도 드는 AI 비용 (무료 1장·타로 무료 풀이)">
          <div className="-mx-1 overflow-x-auto">
            <table className="w-full min-w-[420px] text-[13px] tabular-nums">
              <thead><tr className="text-left text-xs text-muted-foreground"><th className="px-1 py-1.5 font-normal">기능</th><th className="px-1 text-right font-normal">매출</th><th className="px-1 text-right font-normal">무료 비용</th><th className="px-1 text-right font-normal">유료 비용</th><th className="px-1 text-right font-normal">순이익</th></tr></thead>
              <tbody>
                {o.profit.map((r) => (
                  <tr key={r.feature} className="border-t border-border">
                    <td className="px-1 py-2">{r.feature}</td><td className="px-1 text-right">{won(r.매출)}</td>
                    <td className={cn("px-1 text-right", signCls(-r.무료비용))}>{signedWon(-r.무료비용)}</td><td className={cn("px-1 text-right", signCls(-r.유료비용))}>{signedWon(-r.유료비용)}</td>
                    <td className={cn("px-1 text-right font-semibold", signCls(r.순이익))}>{signedWon(r.순이익)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
        <Card title="AI 비용이 어디서 나가나" sub="호출 종류별 (토큰 수 × 단가)">
          <HBars items={o.costByKind.map((c) => ({ label: c.label, n: c.cost, note: `${c.calls}회 · 1회 ${won(Math.round(c.cost / Math.max(1, c.calls)))}` }))} unit="원" accentFirst />
        </Card>
      </div>
      {o.visitsSince !== null && (
        <p className="rounded-xl bg-muted/60 px-4 py-3 text-[13px] leading-5 text-muted-foreground">
          방문은 {o.visitsSince ? new Date(o.visitsSince + 9 * 3600_000).toISOString().slice(5, 10).replace("-", "/") : "아직"}부터 세기 시작해서(사이트에 방문 측정을 그때 켰어요), 이 기간의 분석·타로 수와 바로 비교할 수 없어요. 그 전 날짜는 그래프에서 비워 뒀어요.
        </p>
      )}
      <Card title="날짜별 방문 · 분석 · 타로" sub={o.cloudflare ? "방문은 Cloudflare 기준(UTC 날짜)" : "방문은 이 사이트의 탭 기록 기준"}>
        <TrendChart data={o.days} />
      </Card>
      <div className="grid gap-4 md:grid-cols-[1.6fr_1fr]">
        <Card title="날짜별 매출" sub={tests ? "테스트 결제 포함" : "테스트 결제 제외"}>
          <RevenueChart data={o.days} />
        </Card>
        <Card title="기기" sub="이번 기간 방문한 탭 기준">
          {totalDev ? <HBars items={o.deviceShare.map((d) => ({ label: d.label, n: d.n, note: pct(d.n, totalDev) }))} /> : <NoEvents />}
        </Card>
      </div>
      {!o.hasEvents && <NoEvents />}
    </div>
  );
}

/* ---------------- 탭: 퍼널 ---------------- */
async function FunnelTab({ p, tests }: { p: Period; tests: boolean }) {
  const f = await getFunnels(p, tests);
  return (
    <div className="flex flex-col gap-4">
      {!f.hasEvents && <NoEvents />}
      <div className="grid gap-4 md:grid-cols-2">
        <Card title="방문에서 결제까지 (대화 분석)" sub="같은 탭에서 이어진 단계. 결제 완료는 같은 기간의 실제 결제 수예요">
          <Funnel steps={f.journey} tail={{ label: "리포트 결제 완료", n: f.journeyPaid, note: "(서버 기록)" }} />
        </Card>
        <Card title="기기별로 나눠 보기" sub="기기마다 첫 단계를 100%로 놓고 비교해요">
          <SegmentFunnel segments={f.byDevice} />
        </Card>
      </div>
      <Card title="타로 → 대화 분석 (타로는 무료 미끼)" sub="타로를 본 탭이 분석·결제까지 이어졌는지. 같은 탭 기준이라 다른 탭이나 다음 날 돌아온 사람은 빠져요">
        <Funnel steps={f.tarotBridge} />
      </Card>
      <div className="grid gap-4 md:grid-cols-2">
        <Card title="방법별: 파일 올리기" sub="'파일로 올리기'를 고른 탭 기준">
          <Funnel steps={f.upload} />
        </Card>
        <Card title="방법별: 메일로 보내기" sub={`'메일로 보내기'를 고른 탭 기준 · 메일이 안 와서 주소 만료 ${f.inboxExpired}`}>
          <Funnel steps={f.email} />
          {f.mailFails.length > 0 && <HBars items={f.mailFails.map((x) => ({ label: x.reason, n: x.n }))} unit="건" accentFirst />}
        </Card>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <Card title="분석 → 리포트 결제" sub="분석 번호로 묶은 서버 기록 (방문 단계 기록 이전 기간도 보여요)">
          <Funnel steps={f.report} />
        </Card>
        <Card title="타로 → 깊은 풀이 결제">
          <Funnel steps={f.tarot} />
          {f.tarotExtra && (
            <ul className="flex flex-col gap-1 rounded-xl bg-muted/60 p-4 text-[13px]">
              <li>앱 안 브라우저로 결제 안내를 본 타로 <b className="font-semibold">{f.tarotExtra.inapp}</b> · 브라우저에서 열기 {f.tarotExtra.inappOpen}</li>
              <li>결제 안 하고 돌아온 타로 <b className="font-semibold">{f.tarotExtra.returned}</b> · 다시 결제하기 {f.tarotExtra.retry}</li>
            </ul>
          )}
        </Card>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <Card title="타로: 기기별" sub="타로 화면에 들어온 탭 기준">
          <SegmentFunnel segments={f.tarotByDevice} />
        </Card>
        <Card title="유입 경로별 (상위 6개)" sub="경로마다 방문 → 분석 시작 화면 → 분석 요청 → 무료 1장 → 결제 페이지">
          <MiniTable head={["경로", "방문", "분석 화면", "요청", "무료 1장", "결제 페이지"]} align={["l", "r", "r", "r", "r", "r"]}
            rows={f.bySource.map((s) => {
              const g = (k: string) => s.steps.find((x) => x.key === k)?.n ?? 0;
              const v = g("visit");
              return [s.source, v, `${g("analyze_view")} (${pct(g("analyze_view"), v)})`, g("submit"), g("free_view"), g("checkout_view")];
            })} />
        </Card>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <Card title="파일 읽기 실패 사유" sub="업로드 단계에서 떠나는 이유">
          <HBars items={f.parseFails.map((x) => ({ label: x.reason, n: x.n }))} unit="건" accentFirst />
        </Card>
        <Card title="분석 요청 실패 사유">
          <HBars items={f.submitFails.map((x) => ({ label: x.reason, n: x.n }))} unit="건" accentFirst />
        </Card>
      </div>
    </div>
  );
}

/* ---------------- 탭: 유입 ---------------- */
async function SourcesTab({ p, tests, q }: { p: Period; tests: boolean; q: Q }) {
  const s = await getSources(p, tests);
  return (
    <div className="flex flex-col gap-4">
      {s.visitsSince !== null && (
        <p className="rounded-xl bg-muted/60 px-4 py-3 text-[13px] leading-5 text-muted-foreground">
          방문은 {s.visitsSince ? new Date(s.visitsSince + 9 * 3600_000).toISOString().slice(5, 16).replace("T", " ").replace("-", "/") : "아직"}부터 세기 시작했어요. 그 전 기간은 방문 칸이 실제보다 적게 보여요(분석·타로·결제는 정확해요).
        </p>
      )}
      <Card title="경로별 성과" sub="매출 순. 결제 전환율 = 결제 ÷ (분석 + 타로)" action={<Csv q={q} type="sources" />}>
        {s.rows.length ? (
          <MiniTable head={["경로", "방문", "분석", "타로", "결제", "매출", "전환율"]} align={["l", "r", "r", "r", "r", "r", "r"]}
            rows={s.rows.map((r) => [r.source, r.방문, r.분석, r.타로, r.결제, won(r.매출), pct(r.전환율)])} />
        ) : <p className="text-sm text-muted-foreground">기록이 없어요</p>}
        <p className="text-xs text-muted-foreground">꼬리표 없음 = 주소 직접 입력·검색·utm 없는 링크·운영자 테스트</p>
      </Card>
      <Card title="날짜별 방문 (경로별로 쌓음)" sub="스레드 글을 올린 날 반응을 확인해요">
        <SourcesChart data={s.daily} series={s.series} />
      </Card>
      <Card title="처음 들어온 화면" sub="탭의 첫 페이지 기준">
        <HBars items={s.landing.map((l) => ({ label: l.page, n: l.n }))} unit="명" />
      </Card>
    </div>
  );
}

/* ---------------- 탭: 행동 ---------------- */
async function BehaviorTab({ p, tests }: { p: Period; tests: boolean }) {
  const b = await getBehavior(p, tests);
  return (
    <div className="flex flex-col gap-4">
      {!b.hasEvents && <NoEvents />}
      <div className="grid gap-4 md:grid-cols-2">
        <Card title="무료 1장을 어디까지 읽었나" sub={`결제 전 무료 화면을 연 ${b.freeViews}명 기준. 75%를 넘겨야 결제 안내가 보여요`}>
          <HBars items={b.readDepth.map((r) => ({ label: `${r.mark} 지점까지`, n: r.n, note: pct(r.rate) }))} unit="명" />
        </Card>
        <Card title="결제까지 걸린 시간" sub="분석·타로를 시작한 때부터 결제 완료까지">
          <HBars items={b.timeToPay.map((t) => ({ label: t.bucket, n: t.n }))} unit="건" />
        </Card>
      </div>
      <Card title="언제 들어오나" sub="요일 × 시간대별 방문 (한국 시간). 휴대폰에서는 시간대별 막대">
        <Heatmap grid={b.heat} label="방문" />
      </Card>
      <Card title="언제 결제하나" sub="요일 × 시간대별 결제">
        <Heatmap grid={b.heatPaid} label="결제" />
      </Card>
      <div className="grid gap-4 md:grid-cols-2">
        <Card title="타로: 질문별 결제율">
          <MiniTable head={["질문", "뽑음", "결제", "결제율"]} align={["l", "r", "r", "r"]} rows={b.tarotKinds.map((k) => [k.label, k.n, k.paid, pct(k.rate)])} />
        </Card>
        <Card title="타로: 상황별 결제율">
          <MiniTable head={["상황", "뽑음", "결제", "결제율"]} align={["l", "r", "r", "r"]} rows={b.tarotSituations.map((k) => [k.label, k.n, k.paid, pct(k.rate)])} />
        </Card>
      </div>
    </div>
  );
}

/* ---------------- 탭: 품질 ---------------- */
async function QualityTab({ p }: { p: Period }) {
  const [qd, diags] = await Promise.all([getQuality(p), getParseDiagnostics(p)]);
  const fmt = (s: number | null) => (s === null ? "-" : s < 90 ? `${s}초` : `${Math.round(s / 6) / 10}분`);
  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <div className="flex flex-col gap-1 rounded-2xl bg-card p-4 ring-1 ring-border"><span className="text-[13px] text-muted-foreground">분석 실패율</span><span className="text-[24px] font-semibold tabular-nums">{pct(qd.failRate)}</span></div>
        <div className="flex flex-col gap-1 rounded-2xl bg-card p-4 ring-1 ring-border"><span className="text-[13px] text-muted-foreground">파일 읽기 실패율</span><span className="text-[24px] font-semibold tabular-nums">{qd.parseFailRate === null ? "-" : pct(qd.parseFailRate)}</span></div>
        <div className="flex flex-col gap-1 rounded-2xl bg-card p-4 ring-1 ring-border"><span className="text-[13px] text-muted-foreground">무료 1장까지 걸린 시간</span><span className="text-[24px] font-semibold tabular-nums">{fmt(qd.resultTime.median)}</span><span className="text-xs text-muted-foreground">느린 10%: {fmt(qd.resultTime.p90)} · {qd.resultTime.n}건</span></div>
        <div className="flex flex-col gap-1 rounded-2xl bg-card p-4 ring-1 ring-border"><span className="text-[13px] text-muted-foreground">위기 신호 감지</span><span className="text-[24px] font-semibold tabular-nums">{qd.safety.analyses + qd.safety.tarot}</span><span className="text-xs text-muted-foreground">분석 {qd.safety.analyses} · 타로 {qd.safety.tarot}</span></div>
      </div>
      <Card title="날짜별 분석 실패율" sub={`타로 실패율 ${pct(qd.tarotFailRate)}`}>
        <RateLine data={qd.daily} dataKey="실패율" label="분석 실패율" />
      </Card>
      <div className="grid gap-4 md:grid-cols-2">
        <Card title="주별 평균 별점">
          {qd.ratings.length ? <RateLine data={qd.ratings} dataKey="avg" label="평균 별점" pct={false} domain={[1, 5]} color="#2a78d6" /> : <p className="text-sm text-muted-foreground">이 기간에 후기가 없어요</p>}
        </Card>
        <Card title="별점 분포">
          <HBars items={qd.ratingDist.map((r) => ({ label: r.star, n: r.n }))} unit="건" />
        </Card>
      </div>
      <Card title="파일 읽기 진단 (최근)" sub="사용자 기기에서 읽은 뒤 숫자와 날짜 줄 '모양'만 남겨요. 저장일 차이가 크면 일부만 올린 것, '못 읽은 날짜 줄'이 많으면 형식이 다른 구간이 있는 것">
        {diags.length ? (
          <MiniTable head={["시각", "기기", "파일", "조각", "크기", "메시지", "기간", "저장일 차이", "못 읽은 날짜 줄", "그 줄 모양"]}
            align={["l", "l", "l", "r", "r", "r", "r", "r", "r", "l"]}
            rows={diags.map((d) => [
              new Date(Date.parse(d.created_at) + 9 * 3600_000).toISOString().slice(5, 16).replace("T", " ").replace("-", "/"),
              DEVICE_LABEL[d.device] ?? d.device, d.file_kind + (d.files > 1 ? `×${d.files}` : ""), d.parts,
              d.total_kb >= 1024 ? `${(d.total_kb / 1024).toFixed(1)}MB` : `${d.total_kb}KB`, d.messages.toLocaleString("ko-KR"),
              `${d.range_days}일${d.truncated ? " (최근만)" : ""}`, d.saved_gap_days === null ? "-" : `${d.saved_gap_days}일`,
              d.odd_lines, d.odd_shape ?? "-",
            ])} />
        ) : <p className="text-sm text-muted-foreground">이 기간에 기록이 없어요 (0018_parse_diagnostics.sql 실행 뒤부터 쌓여요)</p>}
      </Card>
    </div>
  );
}

/* ---------------- 탭: 주문 ---------------- */
const STATUS: Record<string, { label: string; cls: string }> = {
  paid: { label: "결제 완료", cls: "bg-[oklch(0.94_0.05_150)] text-[oklch(0.4_0.1_150)]" },
  ready: { label: "결제창만 엶", cls: "bg-muted text-muted-foreground" },
  failed: { label: "실패", cls: "bg-[oklch(0.95_0.03_25)] text-destructive" },
  refunded: { label: "환불", cls: "bg-[oklch(0.95_0.03_80)] text-[oklch(0.45_0.1_70)]" },
};

async function toggleTest(formData: FormData) {
  "use server";
  if (!isOwnerRequest((await cookies()).get(OWNER_COOKIE)?.value)) return;
  const id = String(formData.get("id") ?? "");
  if (!/^[0-9a-f-]{36}$/i.test(id)) return;
  await setOrderTest(id, formData.get("test") === "1");
  revalidatePath("/owner/admin");
}

async function OrdersTab({ q }: { q: Q }) {
  const all = await getOrders(300);
  const term = (q.q ?? "").trim().toLowerCase();
  const orders = all.filter((o) => (!q.st || (q.st === "test" ? o.test : o.status === q.st && !o.test))
    && (!term || o.id.toLowerCase().includes(term) || (o.paymentId ?? "").toLowerCase().includes(term)));
  const paid = all.filter((o) => o.status === "paid" && !o.test);
  const coupons = paid.filter((o) => o.paidAmount === 0).length;
  return (
    <Card title={`주문 · ${orders.length}건`} sub={`실제 결제 ${paid.length}건${coupons ? `(쿠폰 무료 ${coupons}건)` : ""} · 매출 ${won(paid.reduce((s, o) => s + (o.paidAmount ?? o.amount), 0))}. 운영자 브라우저에서 연 주문은 자동으로 테스트로 표시돼요`} action={<Csv q={q} type="orders" />}>
      <form className="flex flex-wrap gap-2" action="/owner/admin">
        <input type="hidden" name="tab" value="orders" />
        <input name="q" defaultValue={q.q} placeholder="주문번호·그로블 결제번호" className="h-9 min-w-0 flex-1 rounded-full bg-card px-4 text-[14px] ring-1 ring-border outline-none focus-visible:ring-2 focus-visible:ring-ring" />
        <select name="st" defaultValue={q.st ?? ""} className="h-9 rounded-full bg-card px-3 text-[14px] ring-1 ring-border">
          <option value="">전체</option><option value="paid">결제 완료</option><option value="ready">결제창만 엶</option><option value="refunded">환불</option><option value="test">테스트</option>
        </select>
        <button type="submit" className="h-9 rounded-full bg-foreground px-4 text-[14px] text-background">찾기</button>
      </form>
      <ul className="flex flex-col divide-y divide-border">
        {orders.map((o) => {
          const st = STATUS[o.status] ?? { label: o.status, cls: "bg-muted" };
          return (
            <li key={o.id} className={cn("flex flex-col gap-1 py-3 text-[14px]", o.test && "opacity-60")}>
              <div className="flex items-center justify-between gap-2">
                <span className={cn("font-semibold", o.test && "line-through")}>
                  {o.kind} · {o.paidAmount !== null && o.paidAmount !== o.amount ? <>{won(o.paidAmount)} <span className="text-xs font-normal text-muted-foreground line-through">{won(o.amount)}</span></> : won(o.amount)}
                </span>
                <span className="flex items-center gap-1.5">
                  {o.test && <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs text-muted-foreground">테스트</span>}
                  {o.status === "paid" && o.paidAmount === 0 && <span className="rounded-full bg-[oklch(0.95_0.04_80)] px-2.5 py-0.5 text-xs text-[oklch(0.45_0.1_70)]">쿠폰 무료</span>}
                  <span className={cn("rounded-full px-2.5 py-0.5 text-xs", st.cls)}>{st.label}</span>
                </span>
              </div>
              <span className="text-xs text-muted-foreground tabular-nums">주문 {kst(o.createdAt)}{o.paidAt ? ` · 결제 ${kst(o.paidAt)}` : ""}</span>
              <span className="break-all text-xs text-muted-foreground">주문번호 {o.id.slice(0, 8)}{o.paymentId ? ` · 그로블 ${o.paymentId}` : ""}{o.email ? ` · ${o.email}` : ""}</span>
              {o.status === "paid" && (
                <form action={toggleTest}>
                  <input type="hidden" name="id" value={o.id} />
                  <input type="hidden" name="test" value={o.test ? "0" : "1"} />
                  <button type="submit" className="text-xs text-muted-foreground underline underline-offset-2 hover:text-foreground">{o.test ? "실제 결제로 되돌리기" : "테스트로 빼기"}</button>
                </form>
              )}
            </li>
          );
        })}
        {!orders.length && <li className="py-4 text-sm text-muted-foreground">해당하는 주문이 없어요</li>}
      </ul>
    </Card>
  );
}

/* ---------------- 탭: 후기 ---------------- */
async function toggleFeatured(formData: FormData) {
  "use server";
  if (!isOwnerRequest((await cookies()).get(OWNER_COOKIE)?.value)) return;
  const id = String(formData.get("id") ?? "");
  if (!/^[0-9a-f-]{36}$/i.test(id)) return;
  await setReviewFeatured(id, formData.get("on") === "1");
  revalidateTag("reviews");
  revalidatePath("/owner/admin");
}

async function ReviewsTab({ q }: { q: Q }) {
  const all = await getReviews();
  const f = q.f ?? "all";
  const list = all.filter((r) => f === "public" ? r.allowPublic : f === "report" ? r.kind === "report" : f === "tarot" ? r.kind === "tarot" : f === "low" ? r.rating <= 3 : true);
  const avg = all.length ? all.reduce((s, r) => s + r.rating, 0) / all.length : 0;
  return (
    <Card title={`후기 · ${all.length}건`} sub={all.length ? `평균 ★ ${avg.toFixed(1)}` : undefined} action={<Csv q={q} type="reviews" />}>
      <Chips items={[{ key: "all", label: "전체" }, { key: "low", label: "★3 이하" }, { key: "public", label: "공개 동의" }, { key: "report", label: "리포트" }, { key: "tarot", label: "타로" }]}
        active={f} to={(k) => href(q, { tab: "reviews", f: k })} />
      <ul className="flex flex-col divide-y divide-border">
        {list.map((r, i) => (
          <li key={i} className="flex flex-col gap-1.5 py-4">
            <div className="flex items-center justify-between text-[13px]">
              <span><b className="font-semibold text-primary">{"★".repeat(r.rating)}</b><span className="text-muted-foreground">{"★".repeat(5 - r.rating)}</span> · {r.kind === "report" ? "리포트" : "타로"}</span>
              <span className="text-xs text-muted-foreground tabular-nums">{kst(r.createdAt)}</span>
            </div>
            {r.comment ? <p className="whitespace-pre-wrap text-[15px] leading-6">{r.comment}</p> : <p className="text-sm text-muted-foreground">(별점만)</p>}
            <div className="flex gap-2 text-xs">
              <span className={cn("rounded-full px-2 py-0.5", r.allowPublic ? "bg-[oklch(0.94_0.05_150)] text-[oklch(0.4_0.1_150)]" : "bg-muted text-muted-foreground")}>{r.allowPublic ? "공개 동의" : "비공개"}</span>
              {r.coupon && <span className="rounded-full bg-[oklch(0.95_0.03_20)] px-2 py-0.5 text-primary">쿠폰 지급</span>}
              {r.tester && <span className="rounded-full bg-[oklch(0.95_0.04_80)] px-2 py-0.5 text-[oklch(0.45_0.1_70)]">체험단(무료 쿠폰)</span>}
              {r.featured && <span className="rounded-full bg-foreground px-2 py-0.5 text-background">사이트에 띄움</span>}
            </div>
            {r.featured === null ? null : r.allowPublic && r.comment ? (
              <form action={toggleFeatured}>
                <input type="hidden" name="id" value={r.id} />
                <input type="hidden" name="on" value={r.featured ? "0" : "1"} />
                <button type="submit" className="text-xs text-muted-foreground underline underline-offset-2 hover:text-foreground">
                  {r.featured ? "사이트에서 내리기" : "사이트에 띄우기"}
                </button>
              </form>
            ) : <span className="text-xs text-muted-foreground">{r.comment ? "공개 동의를 안 해서 띄울 수 없어요" : "글이 없어서 띄울 수 없어요"}</span>}
          </li>
        ))}
        {!list.length && <li className="py-4 text-sm text-muted-foreground">해당하는 후기가 없어요</li>}
      </ul>
      <p className="text-xs text-muted-foreground">
        띄운 후기는 결과 화면(잠긴 장 위)과 결제 화면에 나오고, 3개 이상이면 홈에도 나와요. 체험단·쿠폰 후기에는 그 사실이 자동으로 함께 표시돼요.
        {all.some((r) => r.featured === null) && " (사이트에 띄우려면 0020_review_featured.sql을 먼저 실행해 주세요)"}
      </p>
    </Card>
  );
}

/* ---------------- 화면 ---------------- */
export default async function AdminPage({ searchParams }: { searchParams: Promise<Q> }) {
  if (!isOwnerRequest((await cookies()).get(OWNER_COOKIE)?.value)) redirect("/owner");
  const q = await searchParams;
  const tab = q.tab ?? "overview";
  const p = parsePeriod(q);
  const tests = q.tests === "1";
  const timed = !["orders", "reviews"].includes(tab);

  return (
    <AppShell padded={false} aside="어드민">
      <div className="flex w-full flex-col gap-4 px-4 pb-16 pt-5 md:mx-auto md:max-w-6xl md:px-8 md:pt-8">
        <div className="flex items-center justify-between gap-3">
          <h1 className="text-[22px] font-semibold md:text-[26px]">어드민</h1>
          {timed && <Csv q={q} type="daily" />}
        </div>
        <Chips items={TABS} active={tab} to={(k) => href(q, { tab: k })} />
        {timed && (
          <div className="flex flex-col gap-3 rounded-2xl bg-muted/50 p-3 md:flex-row md:items-center md:justify-between">
            <Chips items={RANGES} active={p.key} to={(k) => href({ ...q, from: undefined, to: undefined }, { range: k })} />
            <form action="/owner/admin" className="flex flex-wrap items-center gap-2 text-[13px]">
              <input type="hidden" name="tab" value={tab} />
              {q.tests && <input type="hidden" name="tests" value={q.tests} />}
              <input type="date" name="from" defaultValue={q.from} className="h-9 rounded-full bg-card px-3 ring-1 ring-border" aria-label="시작 날짜" />
              <span className="text-muted-foreground">~</span>
              <input type="date" name="to" defaultValue={q.to} className="h-9 rounded-full bg-card px-3 ring-1 ring-border" aria-label="끝 날짜" />
              <button type="submit" className="h-9 rounded-full bg-foreground px-4 text-background">적용</button>
              <Link href={href(q, { tests: tests ? undefined : "1" })} className={cn("flex h-9 items-center rounded-full px-3 ring-1 ring-border", tests && "bg-foreground text-background")}>
                {tests ? "테스트 포함 중" : "테스트 제외 중"}
              </Link>
            </form>
          </div>
        )}
        {timed && <p className="text-xs text-muted-foreground">{p.label} · 직전 같은 기간과 비교 · 운영자 테스트(분석·타로)는 함께 세어져요</p>}

        {tab === "funnel" ? <FunnelTab p={p} tests={tests} />
          : tab === "sources" ? <SourcesTab p={p} tests={tests} q={q} />
          : tab === "behavior" ? <BehaviorTab p={p} tests={tests} />
          : tab === "quality" ? <QualityTab p={p} />
          : tab === "orders" ? <OrdersTab q={q} />
          : tab === "reviews" ? <ReviewsTab q={q} />
          : <Overview p={p} tests={tests} />}
      </div>
    </AppShell>
  );
}
