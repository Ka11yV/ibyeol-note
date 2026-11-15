import { afterEach, describe, expect, it, vi } from "vitest";
import { isOwnerRequest, ownerCookieValue, verifyOwnerCode } from "../src/lib/server/owner";

vi.mock("server-only", () => ({}));
afterEach(() => { delete process.env.OWNER_BYPASS_SECRET; });

describe("운영자 예외", () => {
  it("비밀값이 없거나 짧으면 꺼져 있다", () => {
    expect(verifyOwnerCode("anything")).toBe(false);
    process.env.OWNER_BYPASS_SECRET = "short";
    expect(ownerCookieValue()).toBeNull();
    expect(isOwnerRequest("x")).toBe(false);
  });
  it("코드가 맞아야 하고, 쿠키에는 비밀값이 아닌 서명이 들어간다", () => {
    const secret = "a".repeat(40);
    process.env.OWNER_BYPASS_SECRET = secret;
    expect(verifyOwnerCode("b".repeat(40))).toBe(false);
    expect(verifyOwnerCode(secret)).toBe(true);
    const v = ownerCookieValue()!;
    expect(v).not.toContain(secret);
    expect(isOwnerRequest(v)).toBe(true);
    expect(isOwnerRequest(v.replace(/.$/, "0"))).toBe(v.endsWith("0"));
  });
});
