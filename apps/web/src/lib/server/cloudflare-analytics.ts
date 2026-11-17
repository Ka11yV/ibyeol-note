import "server-only";

/**
 * Cloudflare Web Analytics 일별 방문·페이지뷰 (어드민 그래프용).
 * 서버 설정 CF_API_TOKEN(계정 Analytics 읽기 권한)이 있을 때만 켜진다. 없거나 실패하면 null → 어드민은 자체 기록으로 센다.
 * 계정 ID·사이트 태그는 비밀값이 아니라 기본값을 두고, 바뀌면 CF_ACCOUNT_ID·CF_SITE_TAG 로 덮어쓴다.
 * Cloudflare 의 날짜는 UTC 기준이다(한국 날짜와 9시간 어긋날 수 있음).
 */
export interface CfDay { date: string; visits: number; pageviews: number }

const ACCOUNT = process.env.CF_ACCOUNT_ID || "be3355c3821cbe38bf4069530ba4b85a";
const SITE = process.env.CF_SITE_TAG || "1f70383e9d9f4d5cbf9b8c535aad6a08";
const cache = new Map<string, { at: number; data: CfDay[] | null }>();

const QUERY = `query Rum($account: string!, $filter: AccountRumPageloadEventsAdaptiveGroupsFilter_InputObject) {
  viewer { accounts(filter: { accountTag: $account }) {
    rumPageloadEventsAdaptiveGroups(limit: 1000, filter: $filter, orderBy: [date_ASC]) {
      count
      sum { visits }
      dimensions { date }
    }
  } }
}`;

export async function getCloudflareDaily(from: number, to: number): Promise<CfDay[] | null> {
  const token = process.env.CF_API_TOKEN?.trim();
  if (!token) return null;
  const key = `${Math.floor(from / 600_000)}:${Math.floor(to / 600_000)}`;
  const hit = cache.get(key);
  if (hit && Date.now() - hit.at < 10 * 60_000) return hit.data;
  let data: CfDay[] | null = null;
  try {
    const res = await fetch("https://api.cloudflare.com/client/v4/graphql", {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        query: QUERY,
        variables: {
          account: ACCOUNT,
          filter: { AND: [{ datetime_geq: new Date(from).toISOString(), datetime_lt: new Date(to).toISOString() }, { siteTag: SITE }] },
        },
      }),
      signal: AbortSignal.timeout(8000),
      cache: "no-store",
    });
    const json = (await res.json()) as {
      data?: { viewer?: { accounts?: { rumPageloadEventsAdaptiveGroups?: { count: number; sum: { visits: number }; dimensions: { date: string } }[] }[] } };
      errors?: { message: string }[] | null;
    };
    const groups = json.data?.viewer?.accounts?.[0]?.rumPageloadEventsAdaptiveGroups;
    if (res.ok && groups && !json.errors?.length) data = groups.map((g) => ({ date: g.dimensions.date, visits: g.sum.visits, pageviews: g.count }));
    else console.warn("[cloudflare] analytics query failed", { status: res.status, error: json.errors?.[0]?.message?.slice(0, 120) });
  } catch (e) {
    console.warn("[cloudflare] analytics request failed", { name: (e as Error)?.name });
  }
  cache.set(key, { at: Date.now(), data });
  return data;
}
