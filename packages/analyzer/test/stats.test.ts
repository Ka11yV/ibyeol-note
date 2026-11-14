import { describe, expect, it } from "vitest";
import { anonymize, computeStats, extractKeySegments, parseKakaoExport, type ParsedChat } from "../src/index";
import { fixture } from "./helpers";

const anonChat = (): ParsedChat => {
  const chat = parseKakaoExport(fixture("ios_sample.txt"));
  return { ...chat, messages: anonymize(chat, "규민"), participants: ["나", "상대"] };
};

describe("computeStats (iOS 샘플, 나=규민)", () => {
  const s = computeStats(anonChat());

  it("기간과 총계", () => {
    expect(s.range.start).toBe("2024-01-03T20:01:00+09:00");
    expect(s.range.end).toBe("2024-05-21T20:01:00+09:00");
    expect(s.totalMessages).toBe(34);
    expect(Object.keys(s.people).sort()).toEqual(["나", "상대"]);
  });

  it("사람별 메시지 수 합 = 전체", () => {
    expect(s.people["나"].messages + s.people["상대"].messages).toBe(s.totalMessages);
  });

  it("월별 지표는 월 순서대로, KST 기준", () => {
    expect(s.monthly.map((m) => m.month)).toEqual(["2024-01", "2024-02", "2024-03", "2024-04", "2024-05"]);
  });

  it("비율 값은 0~1", () => {
    for (const p of Object.values(s.people)) {
      for (const k of ["initiationRate", "lastWordRate", "questionRate", "laughRate", "lateNightRate"] as const) {
        expect(p[k]).toBeGreaterThanOrEqual(0);
        expect(p[k]).toBeLessThanOrEqual(1);
      }
    }
  });

  it("답장 시간 중앙값은 음수가 아님 (시각 역전 줄 무시)", () => {
    for (const p of Object.values(s.people)) {
      if (p.medianReplyMin !== null) expect(p.medianReplyMin).toBeGreaterThanOrEqual(0);
    }
  });

  it("나(규민) 쪽에 연속 메시지와 서운함 표현이 잡힘", () => {
    expect(s.people["나"].doubleTextBursts).toBeGreaterThanOrEqual(2);
    expect(s.people["나"].conflict).toBeGreaterThanOrEqual(2);
  });

  it("식어감 신호를 문장으로 만듦", () => {
    expect(s.coolingSignals.length).toBeGreaterThan(0);
  });
});

describe("computeStats 기본 동작", () => {
  it("빈 대화는 에러", () => {
    expect(() => computeStats(parseKakaoExport(""))).toThrow();
  });

  it("런타임 타임존과 무관하게 새벽 시간대를 KST로 계산", () => {
    const chat = parseKakaoExport("2024. 2. 1. 오전 2:00, 가 : a\n2024. 2. 1. 오전 2:01, 나 : b");
    const s = computeStats(chat);
    expect(s.people["가"].lateNightRate).toBe(1);
    expect(s.people["나"].medianReplyMin).toBe(1);
  });
});

describe("extractKeySegments", () => {
  it("짧은 대화는 전체가 최근 대화 한 구간에 들어감 (중복 없음)", () => {
    const anon = anonChat().messages;
    const segs = extractKeySegments(anon);
    expect(segs.map((x) => x.label)).toEqual(["최근 대화"]);
    expect(segs[0].messages).toHaveLength(anon.length);
    for (const m of segs[0].messages) expect(["나", "상대"]).toContain(m.sender);
  });

  it("최근 대화는 opts.recent개로 자름", () => {
    const segs = extractKeySegments(anonChat().messages, { recent: 5, window: 2, maxConflicts: 1 });
    expect(segs.at(-1)!.messages).toHaveLength(5);
    expect(segs.filter((x) => x.label === "갈등 구간").length).toBeLessThanOrEqual(1);
  });
});

describe("extractKeySegments 구간 구성", () => {
  const mk = (n: number, conflictAt: number[] = []) =>
    Array.from({ length: n }, (_, i) => ({
      ts: new Date(Date.UTC(2024, 0, 1, 0, i)), sender: i % 2 ? "나" : "상대",
      text: conflictAt.includes(i) ? "서운하다" : `m${i}`, kind: "text" as const,
    }));

  it("긴 대화: 초기 → 갈등 → 최근, 서로 겹치지 않음", () => {
    const msgs = mk(1000, [500]);
    const segs = extractKeySegments(msgs);
    expect(segs.map((s) => s.label)).toEqual(["초기 대화", "갈등 구간", "최근 대화"]);
    expect(segs[0].messages).toHaveLength(60);
    expect(segs[2].messages).toHaveLength(150);
    const all = segs.flatMap((s) => s.messages.map((m) => m.text));
    expect(new Set(all).size).toBe(all.length);
  });

  it("짧은 대화: 최근 대화 하나", () => {
    expect(extractKeySegments(mk(100)).map((s) => s.label)).toEqual(["최근 대화"]);
  });

  it("최근 구간 안의 갈등은 따로 떼지 않음", () => {
    const segs = extractKeySegments(mk(1000, [990]));
    expect(segs.map((s) => s.label)).toEqual(["초기 대화", "최근 대화"]);
  });
});

describe("애착 행동 지표", () => {
  const at = (min: number) => new Date(Date.UTC(2024, 0, 1, 0, min));
  const msg = (sender: string, min: number, text: string) => ({ sender, ts: at(min), text, kind: "text" as const });
  const chat = (messages: ReturnType<typeof msg>[]) => ({ participants: ["A", "B"], messages } as unknown as Parameters<typeof computeStats>[0]);

  it("답 없이 30분 넘게 지나 다시 보내면 재촉으로 센다", () => {
    const s = computeStats(chat([msg("A", 0, "뭐해"), msg("A", 45, "자?"), msg("B", 50, "아니")]));
    expect(s.people.A.chaseCount).toBe(1);
    expect(s.people.B.chaseCount).toBe(0);
  });
  it("긴 메시지에 짧은 한 차례로 답한 비율 (이어 보낸 메시지는 합쳐서 본다)", () => {
    const long = "오늘 정말 많이 힘들었어 너랑 이야기하고 싶은데 요즘 우리 대화가 줄어든 것 같아서 서운해";
    const s = computeStats(chat([
      msg("A", 0, long), msg("B", 1, "ㅇㅇ"),
      msg("A", 2, long), msg("B", 3, "응"), msg("B", 3, "나도 그렇게 느꼈어 미안해"),
    ]));
    expect(s.people.B.shortReplyToLongRate).toBe(0.5);
  });
  it("60분 넘게 걸린 답장 비율", () => {
    const s = computeStats(chat([msg("A", 0, "a"), msg("B", 90, "b"), msg("A", 91, "c"), msg("B", 92, "d")]));
    expect(s.people.B.slowReplyRate).toBe(0.5);
  });
  it("이별 언급 뒤 24시간 안에 사과·그리움을 말하면 되돌림으로 센다", () => {
    const s = computeStats(chat([msg("A", 0, "그냥 헤어지자"), msg("B", 1, "왜 그래"), msg("A", 30, "미안 화나서 그랬어")]));
    expect(s.people.A.breakupMentions).toBe(1);
    expect(s.people.A.breakupWalkbacks).toBe(1);
  });
});
