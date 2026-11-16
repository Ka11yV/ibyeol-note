import "server-only";

/**
 * 리포트 후기 쿠폰 (타로 무료 코드). 서버 설정으로만 관리하고, 후기를 저장한 그 응답에서만 내보낸다.
 *   TAROT_REVIEW_COUPON        코드
 *   TAROT_REVIEW_COUPON_UNTIL  마지막 날 (YYYY-MM-DD, 한국 시간으로 그날 밤 12시까지). 지나면 코드도 안내도 나가지 않는다
 * 코드를 바꿀 때는 서버 app.env 두 줄을 바꾸고 다시 띄운다. 코드는 로그·DB에 남기지 않는다.
 */
export interface CouponOffer { untilLabel: string }

function untilMs(until: string): number | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(until)) return null;
  const t = Date.parse(`${until}T23:59:59+09:00`);
  return Number.isFinite(t) ? t : null;
}

function config(now: number): { code: string; until: string } | null {
  const code = process.env.TAROT_REVIEW_COUPON?.trim();
  const until = process.env.TAROT_REVIEW_COUPON_UNTIL?.trim();
  if (!code || !until) return null;
  const end = untilMs(until);
  return end !== null && now <= end ? { code, until } : null;
}

const label = (until: string) => `${Number(until.slice(5, 7))}월 ${Number(until.slice(8, 10))}일`;

/** 화면에 미리 보여 줄 안내 (코드는 빼고) */
export function couponOffer(now = Date.now()): CouponOffer | null {
  const c = config(now);
  return c ? { untilLabel: label(c.until) } : null;
}

/** 후기를 저장한 직후에만 부른다 */
export function couponForReview(now = Date.now()): { code: string; untilLabel: string } | null {
  const c = config(now);
  return c ? { code: c.code, untilLabel: label(c.until) } : null;
}
