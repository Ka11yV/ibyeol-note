/**
 * 어드민: 대시보드 · 주문 · 후기. 운영자 쿠키가 있는 브라우저에서만 열린다(없으면 /owner 로).
 * 대화 원문은 저장하지 않으므로 여기서도 볼 수 없다. 접근 토큰·IP 해시는 화면에 내보내지 않는다.
 */
import Link from "next/link";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { AppShell, Band } from "@/components/app/app-shell";
import { isOwnerRequest, OWNER_COOKIE } from "@/lib/server/owner";
import { getDashboard, getOrders, getReviews, parseRange, setOrderTest, type Step } from "@/lib/server/admin";
import { revalidatePath } from "next/cache";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";
export const revalidate = 0;

const won = (n: number) => `${n.toLocaleString("ko-KR")}원`;
const pct = (a: number, b: number) => (b ? `${Math.round((a / b) * 100)}%` : "-");
const kst = (iso: string) => new Date(new Date(iso).getTime() + 9 * 3600_000).toISOString().slice(5, 16).replace("T", " ").replace("-", "/");

const TABS = [{ key: "dashboard", label: "대시보드" }, { key: "orders", label: "주문" }, { key: "reviews", label: "후기" }];
const RANGES = [{ key: "today", label: "오늘" }, { key: "7", label: "7일" }, { key: "30", label: "30일" }, { key: "90", label: "90일" }];

function Chips({ items, active, href }: { items: { key: string; label: string }[]; active: string; href: (k: string) => string }) {
  return (
    <div className="no-scrollbar flex gap-2 overflow-x-auto">
      {items.map((t) => (
        <Link key={t.key} href={href(t.key)} aria-current={t.key === active ? "page" : undefined}
          className={cn("flex h-9 shrink-0 items-center rounded-full px-4 text-[14px]",
            t.key === active ? "bg-foreground font-semibold text-background" : "text-secondary-foreground ring-1 ring-inset ring-border")}>
          {t.label}
        </Link>
      ))}
    </div>
  );
}

function Stat({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="flex flex-col gap-1 rounded-2xl bg-card p-4 ring-1 ring-border">
      <span className="text-[13px] text-muted-foreground">{label}</span>
      <span className="text-[22px] font-semibold tabular-nums">{value}</span>
      {sub && <span className="text-xs text-muted-foreground">{sub}</span>}
    </div>
  );
}

/** 단계별 막대. 앞 단계보다 가장 많이 줄어든 곳(앞 단계 3명 이상)을 표시 */
function Funnel({ steps }: { steps: Step[] }) {
  const max = steps[0]?.n ?? 0;
  let worst = -1, rate = 2;
  steps.forEach((s, i) => { if (i && steps[i - 1].n >= 3 && s.n / steps[i - 1].n < rate) { rate = s.n / steps[i - 1].n; worst = i; } });
  return (
    <ol className="flex flex-col gap-3">
      {steps.map((s, i) => (
        <li key={s.label} className="flex flex-col gap-1">
          <div className="flex items-baseline justify-between text-[14px]">
            <span>{s.label}</span>
            <span className="tabular-nums"><b className="font-semibold">{s.n}</b>
              <span className="text-muted-foreground"> · {pct(s.n, max)}{i ? ` (앞 단계의 ${pct(s.n, steps[i - 1].n)})` : ""}</span></span>
          </div>
          <div className="h-2.5 overflow-hidden rounded-full bg-muted">
            <div className={cn("h-full rounded-full", i === worst ? "bg-primary" : "bg-foreground/70")} style={{ width: max ? `${(s.n / max) * 100}%` : 0 }} />
          </div>
          {i === worst && <span className="text-xs text-primary">여기서 가장 많이 빠져요</span>}
        </li>
      ))}
    </ol>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return <section className="flex flex-col gap-4 px-5 py-8"><h2 className="text-[18px] font-semibold">{title}</h2>{children}</section>;
}

async function DashboardTab({ rangeKey }: { rangeKey: string }) {
  const range = parseRange(rangeKey);
  const d = await getDashboard(range);
  const maxAct = Math.max(1, ...d.buckets.map((b) => b.분석 + b.타로));
  return (
    <>
      <div className="px-5 pt-2"><Chips items={RANGES} active={range.key} href={(k) => `/owner/admin?range=${k}`} /></div>
      <Section title={`한눈에 · ${range.label}`}>
        <div className="grid grid-cols-2 gap-3">
          <Stat label="매출" value={won(d.revenue)} sub={d.paid ? `리포트 ${d.paidReports} · 타로 ${d.paidTarot}` : undefined} />
          <Stat label="결제" value={`${d.paid}건`} />
          <Stat label="대화 분석" value={`${d.analyses}건`} />
          <Stat label="타로" value={`${d.tarot}건`} />
          <Stat label="홍보 링크 방문" value={`${d.visits}건`} sub="utm 꼬리표가 붙은 방문만" />
          <Stat label="후기" value={`${d.reviews}건`} sub={d.avgRating ? `평균 ★ ${d.avgRating.toFixed(1)}` : undefined} />
        </div>
        <p className="text-xs text-muted-foreground">전체 방문자 수는 Cloudflare 대시보드 → Web analytics 에서 봐요. 운영자 테스트도 함께 세어져요.</p>
      </Section>
      <Band />
      <Section title="대화 분석 → 리포트 결제">
        {d.analyses ? <Funnel steps={d.reportFunnel} /> : <p className="text-sm text-muted-foreground">이 기간에 시작한 분석이 없어요</p>}
      </Section>
      <Band />
      <Section title="타로 → 깊은 풀이 결제">
        {d.tarot ? (
          <>
            <Funnel steps={d.tarotFunnel} />
            {d.tarotExtra && (
              <ul className="flex flex-col gap-1 rounded-xl bg-muted/60 p-4 text-[14px]">
                <li>앱 안 브라우저로 결제 안내를 본 사람 <b className="font-semibold">{d.tarotExtra.inapp}</b> · 그중 브라우저에서 열기 {d.tarotExtra.inappOpen}</li>
                <li>결제 안 하고 돌아온 사람 <b className="font-semibold">{d.tarotExtra.returned}</b> · 그중 다시 결제하기 {d.tarotExtra.retry}</li>
              </ul>
            )}
            {d.kinds.length > 0 && <p className="text-[14px] text-muted-foreground">많이 고른 질문 · {d.kinds.map((k) => `${k.label} ${k.n}`).join(" · ")}</p>}
          </>
        ) : <p className="text-sm text-muted-foreground">이 기간에 뽑은 타로가 없어요</p>}
      </Section>
      <Band />
      <Section title="어디서 왔나">
        {d.sources.length ? (
          <table className="w-full text-[14px] tabular-nums">
            <thead><tr className="text-left text-xs text-muted-foreground"><th className="py-1 font-normal">경로</th><th className="text-right font-normal">방문</th><th className="text-right font-normal">분석</th><th className="text-right font-normal">타로</th><th className="text-right font-normal">결제</th></tr></thead>
            <tbody>{d.sources.map((s) => (
              <tr key={s.key} className="border-t border-border"><td className="py-2">{s.key}</td><td className="text-right">{s.방문}</td><td className="text-right">{s.분석}</td><td className="text-right">{s.타로}</td><td className="text-right">{s.결제}</td></tr>
            ))}</tbody>
          </table>
        ) : <p className="text-sm text-muted-foreground">기록이 없어요</p>}
        <p className="text-xs text-muted-foreground">꼬리표 없음 = 주소 직접 입력·검색·utm 없는 링크·운영자 테스트</p>
      </Section>
      <Band />
      <Section title={d.bucketUnit === "day" ? "날짜별" : "시간대별"}>
        {d.buckets.length ? (
          <ul className="flex flex-col gap-2">
            {d.buckets.map((b) => (
              <li key={b.key} className="grid grid-cols-[52px_1fr_auto] items-center gap-3 text-[13px] tabular-nums">
                <span className="text-muted-foreground">{b.key}</span>
                <div className="flex h-2 overflow-hidden rounded-full bg-muted">
                  <div className="h-full bg-foreground/70" style={{ width: `${(b.분석 / maxAct) * 100}%` }} />
                  <div className="h-full bg-primary/60" style={{ width: `${(b.타로 / maxAct) * 100}%` }} />
                </div>
                <span>분석 {b.분석} · 타로 {b.타로}{b.결제 ? ` · ${won(b.매출)}` : ""}</span>
              </li>
            ))}
          </ul>
        ) : <p className="text-sm text-muted-foreground">기록이 없어요</p>}
        <p className="flex items-center gap-3 text-xs text-muted-foreground">
          <span className="flex items-center gap-1"><span className="size-2 rounded-full bg-foreground/70" />분석</span>
          <span className="flex items-center gap-1"><span className="size-2 rounded-full bg-primary/60" />타로</span>
        </p>
      </Section>
    </>
  );
}

const STATUS: Record<string, { label: string; cls: string }> = {
  paid: { label: "결제 완료", cls: "bg-[oklch(0.94_0.05_150)] text-[oklch(0.4_0.1_150)]" },
  ready: { label: "결제창만 엶", cls: "bg-muted text-muted-foreground" },
  failed: { label: "실패", cls: "bg-[oklch(0.95_0.03_25)] text-destructive" },
  refunded: { label: "환불", cls: "bg-[oklch(0.95_0.03_80)] text-[oklch(0.45_0.1_70)]" },
};

/** 주문을 테스트로 표시/되돌리기 (서버에서 운영자 쿠키를 다시 확인한다) */
async function toggleTest(formData: FormData) {
  "use server";
  if (!isOwnerRequest((await cookies()).get(OWNER_COOKIE)?.value)) return;
  const id = String(formData.get("id") ?? "");
  if (!/^[0-9a-f-]{36}$/i.test(id)) return;
  await setOrderTest(id, formData.get("test") === "1");
  revalidatePath("/owner/admin");
}

async function OrdersTab() {
  const orders = await getOrders();
  const paid = orders.filter((o) => o.status === "paid" && !o.test);
  const tests = orders.filter((o) => o.status === "paid" && o.test).length;
  return (
    <Section title={`주문 · 최근 ${orders.length}건`}>
      <p className="text-[14px] text-muted-foreground">실제 결제 {paid.length}건 · {won(paid.reduce((s, o) => s + o.amount, 0))}{tests ? ` (테스트 결제 ${tests}건은 매출에서 뺐어요)` : ""}. 환불할 때는 그로블 결제번호로 그로블에서 찾으면 돼요. 운영자 브라우저에서 연 주문은 자동으로 테스트로 표시돼요.</p>
      {orders.length ? (
        <ul className="flex flex-col divide-y divide-border">
          {orders.map((o) => {
            const st = STATUS[o.status] ?? { label: o.status, cls: "bg-muted" };
            return (
              <li key={o.id} className={cn("flex flex-col gap-1 py-3 text-[14px]", o.test && "opacity-60")}>
                <div className="flex items-center justify-between gap-2">
                  <span className={cn("font-semibold", o.test && "line-through")}>{o.kind} · {won(o.amount)}</span>
                  <span className="flex items-center gap-1.5">
                    {o.test && <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs text-muted-foreground">테스트</span>}
                    <span className={cn("rounded-full px-2.5 py-0.5 text-xs", st.cls)}>{st.label}</span>
                  </span>
                </div>
                <span className="text-xs text-muted-foreground tabular-nums">
                  주문 {kst(o.createdAt)}{o.paidAt ? ` · 결제 ${kst(o.paidAt)}` : ""}
                </span>
                <span className="break-all text-xs text-muted-foreground">
                  주문번호 {o.id.slice(0, 8)}{o.paymentId ? ` · 그로블 ${o.paymentId}` : ""}{o.email ? ` · ${o.email}` : ""}
                </span>
                {o.status === "paid" && (
                  <form action={toggleTest}>
                    <input type="hidden" name="id" value={o.id} />
                    <input type="hidden" name="test" value={o.test ? "0" : "1"} />
                    <button type="submit" className="text-xs text-muted-foreground underline underline-offset-2 hover:text-foreground">
                      {o.test ? "실제 결제로 되돌리기" : "테스트로 빼기"}
                    </button>
                  </form>
                )}
              </li>
            );
          })}
        </ul>
      ) : <p className="text-sm text-muted-foreground">주문이 아직 없어요</p>}
    </Section>
  );
}

async function ReviewsTab({ filter }: { filter: string }) {
  const all = await getReviews();
  const list = all.filter((r) => filter === "public" ? r.allowPublic : filter === "report" ? r.kind === "report" : filter === "tarot" ? r.kind === "tarot" : true);
  const avg = all.length ? all.reduce((s, r) => s + r.rating, 0) / all.length : 0;
  const dist = [5, 4, 3, 2, 1].map((n) => ({ n, c: all.filter((r) => r.rating === n).length }));
  return (
    <>
      <Section title={`후기 · ${all.length}건`}>
        {all.length > 0 && (
          <div className="flex items-center gap-5">
            <div className="flex flex-col"><span className="text-[32px] font-semibold tabular-nums">★ {avg.toFixed(1)}</span><span className="text-xs text-muted-foreground">평균</span></div>
            <ul className="flex flex-1 flex-col gap-1">
              {dist.map((d) => (
                <li key={d.n} className="grid grid-cols-[20px_1fr_24px] items-center gap-2 text-xs tabular-nums">
                  <span>{d.n}</span>
                  <div className="h-1.5 overflow-hidden rounded-full bg-muted"><div className="h-full bg-primary" style={{ width: `${(d.c / all.length) * 100}%` }} /></div>
                  <span className="text-right text-muted-foreground">{d.c}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
        <Chips items={[{ key: "all", label: "전체" }, { key: "public", label: "공개 동의" }, { key: "report", label: "리포트" }, { key: "tarot", label: "타로" }]}
          active={filter} href={(k) => `/owner/admin?tab=reviews&f=${k}`} />
      </Section>
      <ul className="flex flex-col divide-y divide-border px-5 pb-8">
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
            </div>
          </li>
        ))}
        {!list.length && <li className="py-4 text-sm text-muted-foreground">해당하는 후기가 없어요</li>}
      </ul>
      <p className="px-5 pb-8 text-xs text-muted-foreground">쿠폰을 받은 후기를 홍보에 쓸 때는 ‘후기 작성 시 쿠폰 지급’ 사실을 함께 밝혀야 해요.</p>
    </>
  );
}

export default async function AdminPage({ searchParams }: { searchParams: Promise<{ tab?: string; range?: string; f?: string }> }) {
  if (!isOwnerRequest((await cookies()).get(OWNER_COOKIE)?.value)) redirect("/owner");
  const { tab = "dashboard", range, f = "all" } = await searchParams;
  return (
    <AppShell padded={false} aside="어드민">
      <div className="w-full md:mx-auto md:max-w-3xl">
      <div className="flex flex-col gap-3 px-5 pt-6">
        <h1 className="text-[22px] font-semibold">어드민</h1>
        <Chips items={TABS} active={tab} href={(k) => `/owner/admin?tab=${k}`} />
      </div>
      {tab === "orders" ? <OrdersTab /> : tab === "reviews" ? <ReviewsTab filter={f} /> : <DashboardTab rangeKey={range ?? "7"} />}
      </div>
    </AppShell>
  );
}
