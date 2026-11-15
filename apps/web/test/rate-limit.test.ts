import { describe, expect, it } from "vitest";
import { clientIp, decideRateLimit, limitsFromEnv } from "../src/lib/analysis/rate-limit-policy";

const L = { perHour: 3, perDay: 10, dailyCap: 300 };

describe("decideRateLimit", () => {
  it("한도 안이면 허용", () => {
    expect(decideRateLimit({ ipLastHour: 2, ipLastDay: 9, globalLastDay: 299 }, L)).toEqual({ allowed: true });
  });
  it("시간당 한도", () => {
    expect(decideRateLimit({ ipLastHour: 3, ipLastDay: 3, globalLastDay: 0 }, L)).toMatchObject({ allowed: false, reason: "ip_hour" });
  });
  it("하루 한도가 시간당보다 우선", () => {
    expect(decideRateLimit({ ipLastHour: 3, ipLastDay: 10, globalLastDay: 0 }, L)).toMatchObject({ reason: "ip_day" });
  });
  it("전체 상한이 가장 우선", () => {
    expect(decideRateLimit({ ipLastHour: 0, ipLastDay: 0, globalLastDay: 300 }, L)).toMatchObject({ reason: "global_day" });
  });
});

describe("limitsFromEnv", () => {
  it("값이 없거나 이상하면 기본값", () => {
    const D = { perHour: 3, perDay: 3, dailyCap: 300 };   // 새 대화 분석은 IP당 하루 3번
    expect(limitsFromEnv({})).toEqual(D);
    expect(limitsFromEnv({ RATE_LIMIT_PER_HOUR: "abc", RATE_LIMIT_PER_DAY: "-1", DAILY_ANALYSIS_CAP: "50" })).toEqual({ ...D, dailyCap: 50 });
  });
});

describe("clientIp", () => {
  it("x-forwarded-for 첫 값", () => {
    expect(clientIp(new Headers({ "x-forwarded-for": "1.2.3.4, 10.0.0.1" }))).toBe("1.2.3.4");
  });
  it("없으면 x-real-ip, 그것도 없으면 unknown", () => {
    expect(clientIp(new Headers({ "x-real-ip": "5.6.7.8" }))).toBe("5.6.7.8");
    expect(clientIp(new Headers())).toBe("unknown");
  });
});
