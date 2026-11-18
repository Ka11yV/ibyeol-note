import { describe, expect, it } from "vitest";
import { findHookCandidates } from "../src/lib/analysis/hook-candidates";
import type { TranscriptMessage } from "../src/lib/analysis/transcript";

const m = (id: number, ts: string, sender: "나" | "상대", text: string, segment = 0): TranscriptMessage =>
  ({ id: `m${id}`, segment, segmentLabel: "", ts, sender, text, kind: "text" });

describe("findHookCandidates", () => {
  it("finds silence, short reply to a long message, deferral and the last word", () => {
    const msgs = [
      m(1, "2026-04-01T21:00:00", "나", "오늘 정말 서운했어. 약속을 세 번이나 미루니까 나는 내가 중요하지 않은 사람 같았어."),
      m(2, "2026-04-01T21:05:00", "상대", "응"),
      m(3, "2026-04-01T21:06:00", "나", "그게 다야?"),
      m(4, "2026-04-01T21:30:00", "상대", "나중에 얘기하자"),
      m(5, "2026-04-03T09:00:00", "나", "잘 잤어?"),
      m(6, "2026-04-03T10:00:00", "상대", "ㅋㅋ"),
    ];
    const c = findHookCandidates(msgs);
    const byId = Object.fromEntries(c.map((x) => [x.id, x.why]));
    expect(byId.m2).toContain("짧은 답");
    expect(byId.m4).toContain("멈춤");
    expect(byId.m4).toContain("미루");
    expect(byId.m4).toContain("마지막 말");
    expect(byId.m6).toBeUndefined();
    expect(c[0].id).toBe("m4");
  });
});
