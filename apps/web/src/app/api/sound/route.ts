import { NextResponse, type NextRequest } from "next/server";
import { clientIp } from "@/lib/analysis/rate-limit-policy";
import { hashIp } from "@/lib/server/rate-limit";
import { isOwnerRequest, OWNER_COOKIE } from "@/lib/server/owner";
import { readStory } from "@/lib/server/sound";
import { StoryInput } from "@/lib/sound/story";

export const runtime = "nodejs";

/** POST /api/sound — 사연을 읽고 곡 분위기·제목·문장을 정한다 (사연은 저장하지 않음) */
export async function POST(request: NextRequest) {
  let body: unknown;
  try { body = await request.json(); } catch { return NextResponse.json({ error: "invalid_json" }, { status: 400 }); }
  const parsed = StoryInput.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "invalid_payload" }, { status: 400 });
  const r = await readStory(parsed.data.story, hashIp(clientIp(request.headers)), isOwnerRequest(request.cookies.get(OWNER_COOKIE)?.value));
  if (!r.ok) return NextResponse.json({ error: r.error }, { status: r.error === "rate_limited" ? 429 : 502 });
  return NextResponse.json(r.value);
}
