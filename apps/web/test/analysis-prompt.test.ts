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

describe("결제 전에 읽은 앞 장 (first_reading)", () => {
  const base = { req: { stats, userContext: { status: "breakup" as const } }, metrics: computeMetrics([], new Map()), codedTranscript: "" };
  it("앞 장이 있으면 끊긴 2장 끝 문장까지 넣어 이어 쓰게 함", () => {
    const s = buildAnalysisInput({ ...base, firstReading: {
      cycleName: "확인할수록 멀어지는 고리", quote: { text: "좀 지쳐", sender: "상대" }, hooks: [], reading: "해석.",
      cycle: { intro: "시작.", steps: [{ who: "나", text: "물었어요.", quote: null }], meaning: "의미." },
      turn: "그런데 5월부터 달라져요.",
    } });
    expect(s).toContain("<first_reading>");
    expect(s).toContain("그런데 5월부터 달라져요.");
  });
  it("예전 결과(1장 없음)면 넣지 않음", () => {
    expect(buildAnalysisInput({ ...base, firstReading: { cycleName: "c", quote: null, hooks: [] } })).not.toContain("<first_reading>");
  });
});
