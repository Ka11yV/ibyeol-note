import { describe, expect, it } from "vitest";
import { EnvelopeError, seal, signInternal, unseal, verifyInternal } from "../src/envelope";

const KEY = btoa(String.fromCharCode(...new Uint8Array(32).map((_, i) => i * 7)));
const bytes = new TextEncoder().encode("2026년 6월 1일 오전 8:52, 도윤 : 일어났어?");

describe("seal / unseal (AES-256-GCM)", () => {
  it("같은 주소로만 풀린다", async () => {
    const s = await seal(KEY, bytes, "abc123");
    expect(new TextDecoder().decode(await unseal(KEY, s, "abc123"))).toContain("일어났어?");
    await expect(unseal(KEY, s, "other")).rejects.toBeInstanceOf(EnvelopeError);
  });
  it("암호문이 바뀌면 거부", async () => {
    const s = await seal(KEY, bytes, "abc123");
    const tampered = { ...s, data: s.data.slice(0, -4) + (s.data.endsWith("AAAA") ? "BBBB" : "AAAA") };
    await expect(unseal(KEY, tampered, "abc123")).rejects.toBeInstanceOf(EnvelopeError);
  });
  it("키 형식이 틀리면 분명한 에러", async () => {
    await expect(seal(btoa("short"), bytes, "a")).rejects.toThrow(/32바이트/);
  });
  it("매번 다른 IV", async () => {
    const [a, b] = await Promise.all([seal(KEY, bytes, "x"), seal(KEY, bytes, "x")]);
    expect(a.iv).not.toBe(b.iv);
  });
});

describe("내부 요청 서명", () => {
  const NOW = 1_800_000_000;
  it("맞는 서명·시각", async () => {
    const sig = await signInternal("s3cret", String(NOW), '{"op":"claim"}');
    expect(await verifyInternal("s3cret", String(NOW), sig, '{"op":"claim"}', NOW)).toBe(true);
  });
  it("본문·비밀값·시각이 다르면 거부", async () => {
    const sig = await signInternal("s3cret", String(NOW), "{}");
    expect(await verifyInternal("s3cret", String(NOW), sig, "{ }", NOW)).toBe(false);
    expect(await verifyInternal("other", String(NOW), sig, "{}", NOW)).toBe(false);
    expect(await verifyInternal("s3cret", String(NOW), sig, "{}", NOW + 301)).toBe(false);
    expect(await verifyInternal("s3cret", null, sig, "{}", NOW)).toBe(false);
  });
});
