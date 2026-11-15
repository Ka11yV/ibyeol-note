/**
 * 개발 전용 E2E: 무료 요약 → (결제 흉내) → 상세 분석까지 실제 서버로 확인한다. OpenAI 비용이 든다 (요약 + 상세 1회).
 * 사용법: pnpm e2e:paid <대화 파일> <내 이름|@fewer> [base=http://localhost:3000] [--summary-only]
 *   --summary-only: 무료 요약까지만 만들고 결과 화면 주소를 출력 (결제 안내 화면 확인용, 비용 수 원)
 * 결제: 주문 생성(/api/checkout) → 그로블 웹훅을 서명해서 보내 실제와 같은 경로로 반영한다 (GROBLE_WEBHOOK_SECRET 필요).
 *   --db-paid: 웹훅 대신 DB의 is_paid를 직접 바꾼다
 */
import { readFileSync } from "node:fs";
import { basename, resolve } from "node:path";
import {
  anonymize, assertOneOnOne, computeStats, detectSelfHarm, extractKeySegments, parseKakaoExport,
  readExportFile, toSegmentPayload,
} from "@reconnect/analyzer";
import { createHmac } from "node:crypto";
import { createClient } from "@supabase/supabase-js";

if (process.env.NODE_ENV === "production" || process.env.VERCEL_ENV === "production") {
  console.error("운영 환경에서는 실행할 수 없어요."); process.exit(1);
}
const argv = process.argv.slice(2).filter((a) => !a.startsWith("--"));
const summaryOnly = process.argv.includes("--summary-only");
const [file, meArg, base = "http://localhost:3000"] = argv;
if (!file || !meArg) { console.error("사용법: pnpm e2e:paid <파일> <내 이름|@fewer> [base]"); process.exit(1); }

const path = resolve(process.env.INIT_CWD ?? process.cwd(), file);
const chat = parseKakaoExport(readExportFile(new Uint8Array(readFileSync(path)), basename(path)));
assertOneOnOne(chat);
const count = (n: string) => chat.messages.filter((m) => m.sender === n).length;
const me = meArg === "@fewer" ? [...chat.participants].sort((a, b) => count(a) - count(b))[0] : meArg;
const anon = anonymize(chat, me);
const payload = {
  stats: computeStats({ ...chat, messages: anon, participants: ["나", "상대"] }),
  segments: toSegmentPayload(extractKeySegments(anon)),
  clientSafetyFlag: detectSelfHarm(chat.messages.map((m) => m.text)),
  userContext: { status: "breakup", goal: "reunite" },
};

let failed = 0;
const check = (name: string, cond: boolean) => { console.log(`${cond ? "✓" : "✗"} ${name}`); if (!cond) failed++; };
const json = (b: unknown) => ({ method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(b) });
type View = { status: string; reportState: string; summary: unknown; report: unknown; isPaid: boolean };

async function poll(url: string, done: (v: View) => boolean, timeoutMs: number): Promise<View> {
  const t0 = Date.now();
  for (;;) {
    const v = (await (await fetch(url, { cache: "no-store" })).json()) as View;
    if (done(v) || Date.now() - t0 > timeoutMs) return v;
    await new Promise((r) => setTimeout(r, 2000));
  }
}

// 1) 무료 요약
let t0 = Date.now();
const created = await fetch(`${base}/api/analyses`, json(payload));
check("분석 요청 202", created.status === 202);
const { id, token } = (await created.json()) as { id: string; token: string };
const viewUrl = `${base}/api/analyses/${id}?t=${encodeURIComponent(token)}`;
let v = await poll(viewUrl, (x) => x.status !== "analyzing", 60_000);
console.log(`  무료 요약 ${((Date.now() - t0) / 1000).toFixed(1)}초`);
check("요약 준비됨 (ready, locked)", v.status === "ready" && v.reportState === "locked" && !!v.summary);
check("결제 전 리포트 없음", v.report === null);
if (summaryOnly) {
  console.log(`  결과 화면: ${base}/r/${id}?t=${encodeURIComponent(token)}`);
  process.exit(failed ? 1 : 0);
}

// 2) 결제 전에는 상세 분석을 시작할 수 없음
const early = await fetch(`${base}/api/analyses/${id}/report?t=${encodeURIComponent(token)}`, json(payload));
check("결제 전 상세 분석 요청은 402", early.status === 402);
const wrong = await fetch(`${base}/api/analyses/${id}/report?t=${"x".repeat(43)}`, json(payload));
check("틀린 토큰은 404", wrong.status === 404);

// 3) 결제: 주문 생성 → 서명한 그로블 결제 완료 웹훅
if (process.argv.includes("--db-paid")) {
  const db = createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, { auth: { persistSession: false } });
  await db.from("analyses").update({ is_paid: true }).eq("id", id);
} else {
  const order = await fetch(`${base}/api/checkout`, json({ id, t: token }));
  check("주문 생성 201", order.status === 201);
  const { orderId } = (await order.json()) as { orderId: string };
  const secret = process.env.GROBLE_WEBHOOK_SECRET!, contentId = process.env.GROBLE_CONTENT_ID || process.env.GROBLE_PRODUCT_ID!;
  const send = async (body: string, sig?: string) => {
    const ts = String(Math.floor(Date.now() / 1000));
    return fetch(`${base}/api/webhooks/groble`, { method: "POST", headers: {
      "Content-Type": "application/json", "X-Groble-Timestamp": ts,
      "X-Groble-Signature": sig ?? createHmac("sha256", secret).update(`${ts}.${body}`).digest("hex"),
    }, body });
  };
  const paid = (ref: string, merchantUid: string) => JSON.stringify({ id: `evt_e2e_${merchantUid}`, type: "payment.completed", version: "2026-04-30",
    data: { object: { merchantUid, sellerReference: ref, content: { id: contentId }, options: [{ quantity: 1 }], pricing: { currency: "KRW", finalAmount: 9900 } } } });
  check("위조 서명 웹훅은 401", (await send(paid(orderId, "e2e_forged"), "0".repeat(64))).status === 401);
  check("결제 전에는 아직 잠김", ((await (await fetch(viewUrl)).json()) as View).isPaid === false);
  const merchantUid = `e2e_${Date.now()}`;
  const r1 = await send(paid(orderId, merchantUid));
  check("결제 완료 웹훅 200", r1.status === 200);
  check("같은 웹훅 재전송도 200 (멱등)", (await send(paid(orderId, merchantUid))).status === 200);
  check("결제 후 다시 주문하면 409", (await fetch(`${base}/api/checkout`, json({ id, t: token }))).status === 409);
}
v = await poll(viewUrl, () => true, 0);
check("결제 후 waiting", v.reportState === "waiting");

// 4) 상세 분석
t0 = Date.now();
const start = await fetch(`${base}/api/analyses/${id}/report?t=${encodeURIComponent(token)}`, json(payload));
check("상세 분석 시작 202", start.status === 202);
const again = await fetch(`${base}/api/analyses/${id}/report?t=${encodeURIComponent(token)}`, json(payload));
check("두 번째 요청은 409 (한 결제에 한 번)", again.status === 409);
console.log(`  결과 화면: ${base}/r/${id}?t=${encodeURIComponent(token)}`);
v = await poll(viewUrl, (x) => x.reportState !== "running", 300_000);
console.log(`  상세 분석 ${((Date.now() - t0) / 1000).toFixed(1)}초`);
check("리포트 완성", v.reportState === "ready" && !!v.report);

process.exit(failed ? 1 : 0);
