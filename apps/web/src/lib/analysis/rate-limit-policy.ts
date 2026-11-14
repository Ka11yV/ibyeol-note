/** 요청 횟수 제한 판정 (순수 함수, 테스트용으로 분리) */
export interface RateLimits { perHour: number; perDay: number; dailyCap: number }
export interface RateCounts { ipLastHour: number; ipLastDay: number; globalLastDay: number }

export type RateDecision =
  | { allowed: true }
  | { allowed: false; reason: "ip_hour" | "ip_day" | "global_day"; retryAfterSec: number };

export function decideRateLimit(c: RateCounts, l: RateLimits): RateDecision {
  if (c.globalLastDay >= l.dailyCap) return { allowed: false, reason: "global_day", retryAfterSec: 3600 };
  if (c.ipLastDay >= l.perDay) return { allowed: false, reason: "ip_day", retryAfterSec: 6 * 3600 };
  if (c.ipLastHour >= l.perHour) return { allowed: false, reason: "ip_hour", retryAfterSec: 3600 };
  return { allowed: true };
}

const int = (v: string | undefined, d: number) => {
  const n = Number(v);
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : d;
};

export function limitsFromEnv(env: Record<string, string | undefined> = process.env): RateLimits {
  return {
    perHour: int(env.RATE_LIMIT_PER_HOUR, 3),
    perDay: int(env.RATE_LIMIT_PER_DAY, 10),
    dailyCap: int(env.DAILY_ANALYSIS_CAP, 300),
  };
}

/** 프록시 헤더에서 클라이언트 IP. Vercel은 x-forwarded-for 첫 값이 실제 클라이언트 */
export function clientIp(headers: Headers): string {
  const xff = headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return xff || headers.get("x-real-ip")?.trim() || "unknown";
}
