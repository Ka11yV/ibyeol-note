import { describe, expect, it } from "vitest";
import { stripMsgIds, stripMsgIdsText } from "../src/lib/strip-msg-ids";

describe("stripMsgIdsText", () => {
  it("removes parenthesised ids", () => {
    expect(stripMsgIdsText("상대는 거리를 뒀어요(m117, m113).")).toBe("상대는 거리를 뒀어요.");
    expect(stripMsgIdsText("답이 짧아졌어요 [m12~m15번] 그리고")).toBe("답이 짧아졌어요 그리고");
  });
  it("removes bare ids", () => {
    expect(stripMsgIdsText("m117번 메시지에서 보듯 서운함이 드러났어요.")).toBe("그 말에서 보듯 서운함이 드러났어요.");
    expect(stripMsgIdsText("m12·m15처럼 짧게 답했어요.")).toBe("그 말처럼 짧게 답했어요.");
    expect(stripMsgIdsText("m7는 거리두기였어요.")).toBe("그 말은 거리두기였어요.");
  });
  it("leaves normal text alone", () => {
    expect(stripMsgIdsText("5m 거리, gm12, 오후 3시")).toBe("5m 거리, gm12, 오후 3시");
  });
});

describe("stripMsgIds", () => {
  it("cleans prose but keeps id fields", () => {
    const r = stripMsgIds({ text: "고리가 반복됐어요(m3).", evidence: { messageIds: ["m3", "m9"] }, quoteId: "m4", steps: [{ text: "m5에서 시작돼요" }] });
    expect(r).toEqual({ text: "고리가 반복됐어요.", evidence: { messageIds: ["m3", "m9"] }, quoteId: "m4", steps: [{ text: "그 말에서 시작돼요" }] });
  });
});
