/**
 * API 왕복 확인: 샘플 → (브라우저와 같은) 마스킹·통계 → POST /api/analyses → 폴링 → 결과 검사.
 * 사용법: pnpm e2e:api [baseUrl]   (서버가 떠 있어야 함. 실제 OpenAI 호출이 일어남)
 */
import { readFileSync } from "node:fs";
import { anonymize, computeStats, extractKeySegments, parseKakaoExport, toSegmentPayload } from "@reconnect/analyzer";

const base = process.argv[2] ?? "http://localhost:3100";
const chat = parseKakaoExport(readFileSync(new URL("../../../packages/analyzer/fixtures/ios_sample.txt", import.meta.url), "utf8"));
const anon = anonymize(chat, "규민");
const body = {
  stats: computeStats({ ...chat, messages: anon, participants: ["나", "상대"] }),
  segments: toSegmentPayload(extractKeySegments(anon)),
  clientSafetyFlag: false,
  userContext: { status: "breakup", goal: "understand" },
};

const check = (name: string, ok: boolean) => { console.log(`${ok ? "✓" : "✗"} ${name}`); if (!ok) process.exitCode = 1; };

const bad = await fetch(`${base}/api/analyses`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...body, raw: "원문" }) });
check("모르는 필드가 섞인 요청은 400", bad.status === 400);

const res = await fetch(`${base}/api/analyses`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
check("분석 요청 202", res.status === 202);
const { id, token } = (await res.json()) as { id: string; token: string };
check("토큰 43자(32바이트 base64url)", token.length === 43);

check("토큰 없으면 404", (await fetch(`${base}/api/analyses/${id}`)).status === 404);
check("틀린 토큰 404", (await fetch(`${base}/api/analyses/${id}?t=${"x".repeat(43)}`)).status === 404);
check("결과 페이지도 틀린 토큰이면 404", (await fetch(`${base}/r/${id}?t=wrong`)).status === 404);

const t0 = Date.now();
let view: Record<string, unknown> = {};
while (Date.now() - t0 < 300_000) {
  view = await (await fetch(`${base}/api/analyses/${id}?t=${token}`)).json();
  if (view.status === "ready" || view.status === "failed") break;
  await new Promise((r) => setTimeout(r, 3000));
}
console.log(`  상태 ${view.status}, ${((Date.now() - t0) / 1000).toFixed(0)}초`);
check("분석 완료(ready)", view.status === "ready");
check("요약 포함", !!view.summary);
check("미결제라 report는 null", view.report === null && view.isPaid === false);
check("결과 페이지 200", (await fetch(`${base}/r/${id}?t=${token}`)).status === 200);
const report = (await (await fetch(`${base}/api/analyses/${id}?t=${token}`)).json()) as { summary?: { keyFindings?: string[] } };
check("요약 핵심 발견 3개", report.summary?.keyFindings?.length === 3);

// 요청 횟수 제한: 서버를 RATE_LIMIT_PER_HOUR=1 로 띄웠을 때만 확인 (AI 호출 없이 429가 나와야 함)
if (process.env.E2E_EXPECT_RATE_LIMIT) {
  const again = await fetch(`${base}/api/analyses`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  check("한도를 넘으면 429 + Retry-After", again.status === 429 && !!again.headers.get("retry-after"));
}

// 지금 삭제
check("틀린 토큰으로 삭제 시도 404", (await fetch(`${base}/api/analyses/${id}?t=${"x".repeat(43)}`, { method: "DELETE" })).status === 404);
check("삭제 204", (await fetch(`${base}/api/analyses/${id}?t=${token}`, { method: "DELETE" })).status === 204);
check("삭제 후 조회 404", (await fetch(`${base}/api/analyses/${id}?t=${token}`)).status === 404);

