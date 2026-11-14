import { describe, expect, it } from "vitest";
import type { Code } from "../src/lib/analysis/codes";
import { computeMetrics } from "../src/lib/analysis/metrics";
import { buildTranscript, renderTranscript } from "../src/lib/analysis/transcript";
import { segments } from "./fixtures";

const t = buildTranscript(segments);
const codes = (o: Record<string, Code[]>) => new Map(Object.entries(o));

describe("전사본", () => {
  it("구간을 넘어 m1부터 이어서 번호", () => {
    expect(t.map((m) => m.id)).toEqual(["m1", "m2", "m3", "m4", "m5"]);
    expect(t[3].segment).toBe(1);
  });
  it("구간 머리말과 코드 표시", () => {
    const s = renderTranscript(t, codes({ m1: ["bid"] }));
    expect(s).toContain("[갈등 구간]\nm1 2024-03-10 21:00 나: 오늘 왜 연락 없었어?  ⟨bid⟩");
    expect(s).toContain("m3 2024-03-10 22:41 나: 서운하다 진짜 / 나만 연락하는 것 같아");
    expect(s).toContain("\n\n[최근 대화]\nm4");
  });
});

describe("computeMetrics", () => {
  it("사람별 코드 수, 긍정:부정 비율", () => {
    const m = computeMetrics(t, codes({ m1: ["bid", "criticism"], m2: ["turn_toward", "affection"], m3: ["validation"] }));
    expect(m.codeCounts["나"].criticism).toBe(1);
    expect(m.positive).toEqual({ 나: 1, 상대: 2 });
    expect(m.negative).toEqual({ 나: 1, 상대: 0 });
    expect(m.ratio).toBe(3);
    expect(m.horsemen["나"]).toEqual({ criticism: 1, contempt: 0, defensiveness: 0, stonewalling: 0 });
    expect(m.codedMessages).toBe(3);
    expect(m.totalMessages).toBe(5);
  });

  it("부정이 없으면 비율 null", () => {
    expect(computeMetrics(t, codes({ m2: ["affection"] })).ratio).toBeNull();
  });

  it("연결 시도 → 상대 반응 (다가감)", () => {
    const m = computeMetrics(t, codes({ m1: ["bid"], m2: ["turn_toward"] }));
    expect(m.bidResponses["상대"]).toEqual({ toward: 1, away: 0, against: 0, total: 1, towardRate: 1 });
  });

  it("반응 코드가 없으면 판단 보류, 구간 끝이라 답을 못 본 경우도 세지 않음", () => {
    expect(computeMetrics(t, codes({ m1: ["bid"] })).bidResponses["상대"].total).toBe(0);
    expect(computeMetrics(t, codes({ m3: ["bid"] })).bidResponses["상대"].total).toBe(0);   // m3이 구간0 마지막
  });

  it("같은 구간에서 답이 오지 않으면 외면", () => {
    const seg = [{ label: "x", messages: [
      { ts: "t", sender: "나" as const, text: "a", kind: "text" },
      ...Array.from({ length: 5 }, () => ({ ts: "t", sender: "나" as const, text: "b", kind: "text" })),
      { ts: "t", sender: "상대" as const, text: "c", kind: "text" },
    ] }];
    const tt = buildTranscript(seg);
    expect(computeMetrics(tt, codes({ m1: ["bid"] })).bidResponses["상대"]).toMatchObject({ away: 1, total: 1, towardRate: 0 });
  });
});
