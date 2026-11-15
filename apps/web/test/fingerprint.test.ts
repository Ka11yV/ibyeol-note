import { describe, expect, it, vi } from "vitest";
import { chatFingerprint } from "../src/lib/server/fingerprint";
import { request } from "./fixtures";

vi.mock("server-only", () => ({}));

describe("대화 지문", () => {
  it("같은 대화는 같은 지문, 상황 입력이 달라도 같다", () => {
    const a = request();
    const b = { ...request(), userContext: { status: "dating" as const, goal: "move_on" as const } };
    expect(chatFingerprint(a)).toBe(chatFingerprint(b));
    expect(chatFingerprint(a)).toMatch(/^[0-9a-f]{64}$/);
  });
  it("'나'를 반대로 고르면(같은 파일을 가진 상대) 지문이 달라진다", () => {
    const a = request();
    const swapped = {
      ...a,
      segments: a.segments.map((s) => ({ ...s, messages: s.messages.map((m) => ({ ...m, sender: m.sender === "나" ? "상대" as const : "나" as const })) })),
    };
    expect(chatFingerprint(swapped)).not.toBe(chatFingerprint(a));
  });
  it("대화가 늘어나면 다른 지문", () => {
    const a = request();
    const longer = { ...a, stats: { ...a.stats, totalMessages: a.stats.totalMessages + 1 } };
    expect(chatFingerprint(longer)).not.toBe(chatFingerprint(a));
  });
});
