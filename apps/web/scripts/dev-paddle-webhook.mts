/**
 * 개발 전용: Paddle 웹훅을 흉내 내 결제 반영 흐름을 끝까지 확인한다 (Paddle 서버 없이).
 * 사용법: pnpm dev:paddle-webhook <base> </r/{id}?t={token}>
 *   - 서버와 같은 PADDLE_WEBHOOK_SECRET / PADDLE_PRICE_ID 로 서명·가격을 맞춘다
 * 확인 항목: 주문 생성 → 서명 틀림 401 → 다른 가격 무시 → 정상 결제 반영 → 재전송 멱등 → 재결제 409
 */
import { createHmac } from "node:crypto";

if (process.env.NODE_ENV === "production" || process.env.VERCEL_ENV === "production") {
  console.error("운영 환경에서는 실행할 수 없어요."); process.exit(1);
}
const [base, resultUrl] = process.argv.slice(2);
const secret = process.env.PADDLE_WEBHOOK_SECRET;
const priceId = process.env.PADDLE_PRICE_ID;
if (!base || !resultUrl || !secret || !priceId) {
  console.error("사용법: PADDLE_WEBHOOK_SECRET=… PADDLE_PRICE_ID=… pnpm dev:paddle-webhook <base> </r/{id}?t={token}>");
  process.exit(1);
}
const u = new URL(resultUrl, base);
const id = u.pathname.split("/").pop()!;
const t = u.searchParams.get("t")!;

let failed = 0;
const check = (name: string, ok: boolean, detail = "") => {
  console.log(`${ok ? "✓" : "✗"} ${name}${detail ? ` (${detail})` : ""}`);
  if (!ok) failed++;
};
const isPaid = async () => ((await (await fetch(`${base}/api/analyses/${id}?t=${encodeURIComponent(t)}`)).json()) as { isPaid: boolean }).isPaid;
const send = (body: object, key = secret) => {
  const raw = JSON.stringify(body);
  const ts = Math.floor(Date.now() / 1000);
  const h1 = createHmac("sha256", key).update(`${ts}:${raw}`).digest("hex");
  return fetch(`${base}/api/webhooks/paddle`, {
    method: "POST", headers: { "Content-Type": "application/json", "Paddle-Signature": `ts=${ts};h1=${h1}` }, body: raw,
  });
};

check("결제 전 isPaid=false", (await isPaid()) === false);

const co = await fetch(`${base}/api/checkout`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id, t }) });
check("주문 생성 201", co.status === 201, String(co.status));
const { orderId } = (await co.json()) as { orderId: string };

const bad = await fetch(`${base}/api/checkout`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id, t: "wrong" }) });
check("틀린 토큰으로 주문 404", bad.status === 404, String(bad.status));

const txn = `txn_dev${Date.now()}`;
const event = (price: string) => ({
  event_id: `evt_dev${Date.now()}`, event_type: "transaction.completed",
  data: {
    id: txn, status: "completed", currency_code: "KRW",
    custom_data: { order_id: orderId, analysis_id: id },
    items: [{ price: { id: price }, quantity: 1 }],
    details: { totals: { grand_total: "9900" } },
  },
});

const forged = await send(event(priceId), "not-the-secret");
check("서명 틀린 웹훅 401", forged.status === 401, String(forged.status));
check("→ 여전히 결제 전", (await isPaid()) === false);

const cheap = await send(event("pri_cheap"));
check("다른 가격 웹훅은 200 무시", cheap.status === 200, JSON.stringify(await cheap.json()));
check("→ 여전히 결제 전", (await isPaid()) === false);

const good = await send(event(priceId));
check("정상 웹훅 처리", good.status === 200, JSON.stringify(await good.json()));
check("→ 결제 완료 isPaid=true", (await isPaid()) === true);

const replay = await send(event(priceId));
check("같은 웹훅 재전송은 멱등", replay.status === 200, JSON.stringify(await replay.json()));

const again = await fetch(`${base}/api/checkout`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id, t }) });
check("이미 결제한 분석 재주문 409", again.status === 409, String(again.status));

console.log(failed ? `\n${failed}개 실패` : "\n모두 통과");
process.exit(failed ? 1 : 0);
