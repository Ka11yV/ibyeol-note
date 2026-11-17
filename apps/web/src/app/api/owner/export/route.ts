import { NextResponse, type NextRequest } from "next/server";
import { isOwnerRequest, OWNER_COOKIE } from "@/lib/server/owner";
import { getOrders, getReviews } from "@/lib/server/admin";
import { getOverview, getSources, parsePeriod } from "@/lib/server/admin-insights";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const cell = (v: unknown) => {
  const s = v === null || v === undefined ? "" : String(v);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};
const csv = (head: string[], rows: unknown[][]) => "﻿" + [head, ...rows].map((r) => r.map(cell).join(",")).join("\n");

/** GET /api/owner/export?type=daily|sources|orders|reviews&range=… — 운영자만. 엑셀에서 한글이 깨지지 않게 BOM을 붙인다 */
export async function GET(request: NextRequest) {
  if (!isOwnerRequest(request.cookies.get(OWNER_COOKIE)?.value)) return new NextResponse(null, { status: 404 });
  const q = Object.fromEntries(request.nextUrl.searchParams);
  const period = parsePeriod(q);
  const tests = q.tests === "1";
  let body: string;
  switch (q.type) {
    case "sources": {
      const s = await getSources(period, tests);
      body = csv(["경로", "방문", "분석", "타로", "결제", "매출", "결제 전환율"], s.rows.map((r) => [r.source, r.방문, r.분석, r.타로, r.결제, r.매출, (r.전환율 * 100).toFixed(1) + "%"]));
      break;
    }
    case "orders": {
      const o = await getOrders(1000);
      body = csv(["주문 시각", "결제 시각", "종류", "정가", "실제 결제 금액", "상태", "테스트", "주문번호", "그로블 결제번호"], o.map((x) => [x.createdAt, x.paidAt, x.kind, x.amount, x.paidAmount ?? x.amount, x.status, x.test ? "예" : "", x.id, x.paymentId]));
      break;
    }
    case "reviews": {
      const r = await getReviews(1000);
      body = csv(["작성 시각", "종류", "별점", "후기", "공개 동의", "쿠폰"], r.map((x) => [x.createdAt, x.kind === "report" ? "리포트" : "타로", x.rating, x.comment, x.allowPublic ? "예" : "", x.coupon ? "예" : ""]));
      break;
    }
    default: {
      const o = await getOverview(period, tests);
      body = csv(["날짜", "방문", "페이지뷰", "분석", "타로", "결제", "매출", "AI 비용", "순이익"], o.days.map((d) => [d.date, d.방문, d.페이지뷰 ?? "", d.분석, d.타로, d.결제, d.매출, d.비용, d.순이익]));
    }
  }
  return new NextResponse(body, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="ibyeolnote-${q.type || "daily"}-${period.key}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
