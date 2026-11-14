import { describe, expect, it } from "vitest";
import { buildAnalysisInput } from "../src/prompts/analysis";
import { computeMetrics } from "../src/lib/analysis/metrics";

const stats = {
  range: { start: "", end: "", days: 1 }, totalMessages: 0, sessions: 1, monthly: [], coolingSignals: [], people: {},
} as never;
const input = (goal?: "reunite" | "understand" | "move_on") => buildAnalysisInput({
  req: { stats, userContext: { status: "breakup", ...(goal ? { goal } : {}) } },
  metrics: computeMetrics([], new Map()),
  codedTranscript: "",
});

describe("분석 방향", () => {
  it("'다시 만나고 싶어요'를 고르면 재회 모드", () => {
    expect(input("reunite")).toContain("재회 모드");
  });
  it("다른 목표나 미선택이면 기본 모드", () => {
    expect(input("understand")).toContain("기본 모드");
    expect(input()).toContain("기본 모드");
  });
});
