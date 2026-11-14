import { describe, expect, it } from "vitest";
import { attachmentSignals } from "../src/lib/analysis/attachment-signals";
import { borderlineAxes, borderlineNote } from "../src/lib/labels";

const person = (o: Record<string, number>) => ({
  messages: 100, avgLength: 10, initiations: 10, initiationRate: 0.5, medianReplyMin: 1, lastWordRate: 0.5,
  questionRate: 0.1, affection: 1, apology: 1, conflict: 1, laughRate: 0.1, lateNightRate: 0.1, doubleTextBursts: 10,
  chaseCount: 0, slowReplyRate: 0, shortReplyToLongRate: 0, breakupMentions: 0, breakupWalkbacks: 0, ...o,
});
const stats = (me: Record<string, number>, partner: Record<string, number>) => ({
  range: { start: "", end: "", days: 30 }, totalMessages: 0, sessions: 50, monthly: [], coolingSignals: [],
  people: { 나: person(me), 상대: person(partner) },
});

describe("attachmentSignals", () => {
  it("더 많이·먼저·연달아 보내는 쪽은 불안 쪽, 덜 보내고 대화를 끝내는 쪽은 회피 쪽", () => {
    const s = attachmentSignals(stats(
      { messages: 2800, initiationRate: 0.4, doubleTextBursts: 357, lastWordRate: 0.38, slowReplyRate: 0.2, shortReplyToLongRate: 0.3 },
      { messages: 5400, initiationRate: 0.6, doubleTextBursts: 775, lastWordRate: 0.55, slowReplyRate: 0.05, shortReplyToLongRate: 0.1 },
    ));
    const lean = (who: string) => new Set(s.filter((l) => l.who === who).map((l) => l.lean));
    expect(lean("상대")).toEqual(new Set(["anxiety"]));
    expect(lean("나")).toEqual(new Set(["avoidance"]));
  });
  it("이별 언급을 자주 되돌리면 항의 행동 가능성으로 표시", () => {
    const s = attachmentSignals(stats({}, { breakupMentions: 10, breakupWalkbacks: 6 }));
    const l = s.find((x) => x.who === "상대" && x.text.includes("이별"));
    expect(l?.lean).toBe("anxiety");
    expect(l?.text).toContain("항의 행동");
  });
  it("예전 통계(새 지표 없음)에서도 동작", () => {
    const old = stats({}, {});
    for (const p of Object.values(old.people)) {
      delete (p as Record<string, unknown>).chaseCount;
      delete (p as Record<string, unknown>).slowReplyRate;
    }
    expect(() => attachmentSignals(old)).not.toThrow();
  });
});

describe("borderline", () => {
  it("50% ±8%p 안이면 경계선", () => {
    expect(borderlineAxes({ anxiety: 0.69, avoidance: 0.46 })).toEqual(["회피"]);
    expect(borderlineAxes({ anxiety: 0.2, avoidance: 0.8 })).toEqual([]);
    expect(borderlineNote({ anxiety: 0.69, avoidance: 0.46 })).toContain("회피");
  });
});
