import { afterEach, describe, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({}));
import { reviewQuality } from "../src/lib/review-quality";
import { couponForReview, couponOffer } from "../src/lib/server/review-coupon";

describe("후기 쿠폰 기준 (길이·성의만, 평가 방향은 안 봄)", () => {
  it("성의 있게 쓴 글은 좋은 평가든 아쉬운 평가든 통과", () => {
    expect(reviewQuality("상대 마음을 읽어 주는 부분이 생각보다 정확해서 놀랐어요").ok).toBe(true);
    expect(reviewQuality("분석은 길었는데 제 상황이랑 안 맞는 부분이 많아서 아쉬웠어요").ok).toBe(true);
  });
  it("짧은 글, 자음·모음 반복, 같은 말 반복, 의미 없는 나열은 탈락", () => {
    expect(reviewQuality("좋아요").ok).toBe(false);
    expect(reviewQuality("좋아요 ㅋㅋㅋㅋㅋㅋㅋㅋㅋㅋㅋㅋㅋㅋㅋㅋㅋㅋㅋㅋ").ok).toBe(false);
    expect(reviewQuality("좋아요 좋아요 좋아요 좋아요 좋아요 좋아요 좋아요").ok).toBe(false);
    expect(reviewQuality("아아아아아아아아아아아아아아아아아아아아아아아").ok).toBe(false);
    expect(reviewQuality("asdfasdfqwerqwerzxcvzxcv1234").ok).toBe(false);
    expect(reviewQuality("!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!").ok).toBe(false);
  });
  it("글자 수는 공백·문장부호를 빼고 센다", () => {
    expect(reviewQuality("가 나 다 라 마").count).toBe(5);
  });
});

describe("쿠폰 기간", () => {
  afterEach(() => vi.unstubAllEnvs());
  it("마지막 날 한국 시간 밤 12시까지만, 설정이 없으면 없음", () => {
    vi.stubEnv("TAROT_REVIEW_COUPON", "testcode");
    vi.stubEnv("TAROT_REVIEW_COUPON_UNTIL", "2026-11-23");
    expect(couponForReview(Date.parse("2026-11-23T23:59:00+09:00"))).toEqual({ code: "testcode", untilLabel: "11월 23일" });
    expect(couponForReview(Date.parse("2026-11-24T00:00:01+09:00"))).toBeNull();
    expect(couponOffer(Date.parse("2026-11-20T12:00:00+09:00"))).toEqual({ untilLabel: "11월 23일" });
    expect(JSON.stringify(couponOffer(Date.parse("2026-11-20T12:00:00+09:00")))).not.toContain("testcode");
    vi.stubEnv("TAROT_REVIEW_COUPON_UNTIL", "");
    expect(couponOffer()).toBeNull();
  });
});
