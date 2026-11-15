import { NextResponse, type NextRequest } from "next/server";
import { isOwnerRequest, OWNER_COOKIE, ownerCookieValue, verifyOwnerCode } from "@/lib/server/owner";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const YEAR = 365 * 24 * 3600;

/** GET: 이 브라우저가 운영자로 표시돼 있는지 */
export async function GET(request: NextRequest) {
  return NextResponse.json({ owner: isOwnerRequest(request.cookies.get(OWNER_COOKIE)?.value) }, { headers: { "Cache-Control": "no-store" } });
}

/** POST {code}: 코드가 맞으면 운영자 쿠키를 남긴다 */
export async function POST(request: NextRequest) {
  let code = "";
  try { code = String(((await request.json()) as { code?: unknown }).code ?? ""); } catch { /* 빈 값 */ }
  if (!code || code.length > 200 || !verifyOwnerCode(code)) {
    await new Promise((r) => setTimeout(r, 800));   // 맞혀 보기 늦추기
    return NextResponse.json({ ok: false }, { status: 401 });
  }
  const res = NextResponse.json({ ok: true });
  res.cookies.set(OWNER_COOKIE, ownerCookieValue()!, { httpOnly: true, secure: true, sameSite: "lax", path: "/", maxAge: YEAR });
  return res;
}

/** DELETE: 이 브라우저의 운영자 표시를 지운다 */
export async function DELETE() {
  const res = NextResponse.json({ ok: true });
  res.cookies.set(OWNER_COOKIE, "", { httpOnly: true, secure: true, sameSite: "lax", path: "/", maxAge: 0 });
  return res;
}
