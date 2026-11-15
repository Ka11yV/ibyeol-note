import { NextResponse, type NextRequest } from "next/server";
import { takeInbox } from "@/lib/server/inbox";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * POST /api/inbox/{id}/take?t= — 받은 대화 파일을 한 번만 내려준다. 내려주는 순간 서버의 암호문은 지워진다.
 * 본문은 파일 바이트 그대로 (브라우저가 업로드 방식과 똑같이 기기 안에서 읽는다).
 */
export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  try {
    const r = await takeInbox(id, request.nextUrl.searchParams.get("t"));
    if (!r.ok) {
      const status = r.error === "not_found" ? 404 : r.error === "not_ready" ? 409 : 410;
      return NextResponse.json({ error: r.error }, { status });
    }
    return new NextResponse(Buffer.from(r.bytes), {
      status: 200,
      headers: {
        "Content-Type": "application/octet-stream",
        "X-File-Name": encodeURIComponent(r.fileName),
        "Cache-Control": "no-store",
      },
    });
  } catch (e) {
    console.error("[api/inbox] take failed", { name: (e as Error)?.name });
    return NextResponse.json({ error: "server_error" }, { status: 500 });
  }
}
