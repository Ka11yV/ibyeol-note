import { NextResponse } from "next/server";
import { cleanCampaign } from "@/lib/ref-source";
import { SITE_URL } from "@/lib/site";

/**
 * 스레드용 짧은 링크: utm을 손으로 붙이지 않게 서버가 붙여서 넘긴다.
 *   /t/<campaign>                → /?utm_source=threads&utm_campaign=<campaign>
 *   /t/<campaign>/guide/<slug>   → /guide/<slug>?utm_source=threads&utm_campaign=<campaign>
 * 넘어갈 곳은 이 사이트 안의 경로만 (조각마다 영문 소문자·숫자·하이픈), 다른 사이트로는 보내지 않는다.
 * 302: 같은 짧은 주소를 나중에 다른 곳으로 바꿔도 되게.
 */
const SEG = /^[a-z0-9-]{1,80}$/;

export function GET(_req: Request, ctx: { params: Promise<{ path: string[] }> }) {
  return ctx.params.then(({ path }) => {
    const [first, ...rest] = path.map((p) => decodeURIComponent(p).toLowerCase());
    const campaign = cleanCampaign(first);
    const target = rest.length && rest.every((s) => SEG.test(s)) ? `/${rest.join("/")}` : "/";
    const url = new URL(target, SITE_URL);
    url.searchParams.set("utm_source", "threads");
    if (campaign) url.searchParams.set("utm_campaign", campaign);
    return NextResponse.redirect(url, 302);
  });
}
