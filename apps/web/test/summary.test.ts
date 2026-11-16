import { describe, expect, it, vi } from "vitest";
import { AnalysisFailedError, generateSummary, type CallModel } from "../src/lib/analysis/generate";
import type { ReportT, StoredSummaryT } from "../src/lib/analysis/schema";
import { deriveView, lockPreview, readingLead } from "../src/lib/analysis/view-state";
import { request } from "./fixtures";

const summaryOut = (over: Record<string, unknown> = {}) => ({
  headline: "서로 아끼지만 확인과 거리 사이에서 엇갈린 관계예요.",
  me: { primary: "secure", confidence: 0.6 },          // 두 축과 어긋난 값 → 다시 판정돼야 함
  partner: { primary: "anxious", confidence: 0.7 },
  keyFindings: ["상대가 먼저 말을 건 비율이 64%였어요.", "답장 간격이 점점 길어졌어요.", "갈등 뒤 회복 시도가 있었어요."],
  teaser: "상세 리포트에서는 근거가 된 실제 대화와 반복된 고리를 볼 수 있어요.",
  dimensions: { me: { anxiety: 0.3, avoidance: 0.7 }, partner: { anxiety: 0.8, avoidance: 0.3 } },
  preview: pv(),
  ...over,
});
/** 무료 요약의 앞 장들 (모델 출력 형식) */
function pv(over: Record<string, unknown> = {}) {
  return {
    cycleName: " 확인할수록 멀어지는 고리 ",
    cycle: {
      intro: "연락이 뜸해지는 날 시작돼요. 둘 다 그날을 기억해요.",
      steps: [
        { who: "나", text: "내가 왜 연락이 없었는지 물었어요.", quoteId: "m1" },
        { who: "상대", text: "상대가 짧게 답했어요.", quoteId: "m2" },
        { who: "나", text: "서운함을 꺼냈어요.", quoteId: "m99" },
      ],
      meaning: "둘 다 관계를 지키려 했어요. 방식이 달랐어요.",
    },
    quoteId: "m3",
    reading: "해석 첫 문장이에요. 둘째 문장이에요.",
    turn: "그런데 5월부터 말이 달라져요. 5월 21일, 그 사람이 '우리 그만하자'라고 했을 때 그 말에는",
    hooks: ["질문 1?", "질문 2?", "질문 3?"],
    hookRefs: [["m4", "m1"], ["m99"], ["m5"]],
    ...over,
  };
}
const ok = (o: unknown) => ({ ok: true as const, text: JSON.stringify(o) });

describe("generateSummary (결제 전 무료 요약)", () => {
  it("작은 모델로 한 번 호출, 두 축으로 유형 재판정, 방향 저장", async () => {
    const f = vi.fn<CallModel>(async () => ok(summaryOut()));
    const r = await generateSummary(request({ userContext: { status: "breakup", goal: "reunite" } }), f, "small-model");
    expect(f).toHaveBeenCalledTimes(1);
    expect(f.mock.calls[0][0]).toMatchObject({ schemaName: "relationship_summary", model: "small-model", effort: "low" });
    expect(r.summary.me.primary).toBe("avoidant");
    expect(r.summary.partner.primary).toBe("anxious");
    expect(r.summary.dimensions?.me).toEqual({ anxiety: 0.3, avoidance: 0.7 });
    expect(r.summary.mode).toBe("reunite");
    expect(r.summary.goal).toBe("reunite");
  });

  it("예고편: 메시지 번호를 실제 문장·화자로 바꾸고, 없는 번호면 말풍선 없이", async () => {
    const r = await generateSummary(request(), vi.fn<CallModel>(async () => ok(summaryOut())));
    const p = r.summary.preview!;
    expect(p.cycleName).toBe("확인할수록 멀어지는 고리");
    expect(p.quote).toEqual({ text: "서운하다 진짜\n나만 연락하는 것 같아", sender: "나" });
    expect(p.cycle?.steps.map((x) => x.quote?.text ?? null)).toEqual(["오늘 왜 연락 없었어?", "바빴어", null]);
    expect(p.turn).toContain("우리 그만하자");
    // 질문마다 실제 메시지의 날짜만, 시간순, 없는 번호는 빠짐
    expect(p.hookDates).toEqual([["3월 10일", "5월 21일"], [], ["5월 21일"]]);
    const bad = summaryOut({ preview: pv({ quoteId: "m99" }) });
    const r2 = await generateSummary(request(), vi.fn<CallModel>(async () => ok(bad)));
    expect(r2.summary.preview?.quote).toBeNull();
  });

  it("예고편 문장도 검사 (작업 용어)", async () => {
    const bad = summaryOut({ preview: pv({ hooks: ["전사본에서 보인 장면은?", "b?", "c?"] }) });
    const f = vi.fn<CallModel>().mockResolvedValueOnce(ok(bad)).mockResolvedValueOnce(ok(summaryOut()));
    const r = await generateSummary(request(), f);
    expect(r.meta.failures).toEqual(["summary:jargon"]);
  });

  it("2장 끝 문장이 상대 마음을 좋은 쪽으로 암시하면 다시 쓰게 함", async () => {
    const hopeful = summaryOut({ preview: pv({ turn: "그런데 그 사람은 아직 마음이 남아 있는 것 같아요. 5월 21일에" }) });
    const f = vi.fn<CallModel>().mockResolvedValueOnce(ok(hopeful)).mockResolvedValueOnce(ok(summaryOut()));
    const r = await generateSummary(request(), f);
    expect(f).toHaveBeenCalledTimes(2);
    expect(r.meta.failures).toContain("summary:false_hope");
  });

  it("작업 용어·재회 약속이 있으면 한 번 다시 쓰게 함", async () => {
    const f = vi.fn<CallModel>()
      .mockResolvedValueOnce(ok(summaryOut({ teaser: "전사본을 보면 반드시 다시 만날 수 있어요." })))
      .mockResolvedValueOnce(ok(summaryOut()));
    const r = await generateSummary(request(), f);
    expect(f).toHaveBeenCalledTimes(2);
    expect(r.meta.failures).toEqual(["summary:jargon", "summary:guarantee"]);
  });

  it("두 번 다 걸리면 실패", async () => {
    const f = vi.fn<CallModel>(async () => ok(summaryOut({ headline: "코딩 결과 관계가 식었습니다." })));
    await expect(generateSummary(request(), f)).rejects.toBeInstanceOf(AnalysisFailedError);
  });

  it("스키마 실패 → 재시도", async () => {
    const f = vi.fn<CallModel>().mockResolvedValueOnce({ ok: true, text: "{}" }).mockResolvedValueOnce(ok(summaryOut()));
    const r = await generateSummary(request(), f);
    expect(r.meta).toEqual({ attempts: 2, failures: ["summary:schema"] });
  });
});

describe("deriveView (스키마 변경 없이 두 단계 표현)", () => {
  const summary: StoredSummaryT = {
    headline: "h", me: { primary: "anxious", confidence: 0.6 }, partner: { primary: "avoidant", confidence: 0.6 },
    keyFindings: ["a", "b", "c"], teaser: "t",
    dimensions: { me: { anxiety: 0.7, avoidance: 0.3 }, partner: { anxiety: 0.3, avoidance: 0.7 } }, mode: "reunite",
  };
  const report = { version: 2, mode: "default", me: { dimensions: { anxiety: 0.6, avoidance: 0.6 } }, partner: { dimensions: { anxiety: 0.2, avoidance: 0.8 } } } as unknown as ReportT;

  it.each([
    ["analyzing", false, null, null, "analyzing", "locked"],
    ["failed", false, null, null, "failed", "locked"],
    ["ready", false, summary, null, "ready", "locked"],
    ["ready", true, summary, null, "ready", "waiting"],
    ["analyzing", true, summary, null, "ready", "running"],
    ["failed", true, summary, null, "ready", "failed"],
    ["ready", true, summary, report, "ready", "ready"],
  ] as const)("%s · paid=%s → %s/%s", (status, isPaid, s, r, outStatus, reportState) => {
    const v = deriveView({ status, isPaid, summary: s, report: r });
    expect(v.status).toBe(outStatus);
    expect(v.reportState).toBe(reportState);
  });

  it("예전 형식 예고편은 결제 전에만", () => {
    const withPreview = { ...summary, preview: { cycleName: "c", quote: null, hooks: [] } };
    expect(deriveView({ status: "ready", isPaid: false, summary: withPreview, report: null }).preview?.cycleName).toBe("c");
    expect(deriveView({ status: "ready", isPaid: true, summary: withPreview, report: null }).preview).toBeNull();
  });

  it("앞 장(1장 있음): 결제 전에는 2장 끝을 잘라서, 결제 후에는 전체", () => {
    const chapters = {
      cycleName: "c", quote: null, hooks: [], reading: "해석은 통째로 보여요. 둘째 문장도요.",
      cycle: { intro: "i", steps: [], meaning: "m" },
      turn: "그런데 5월부터 말이 달라져요. 5월 21일, 그 사람이 '우리 그만하자'라고 했을 때 그 말에는 지침이 담겨 있었을 수 있어요.",
    };
    const s = { ...summary, preview: chapters };
    const before = deriveView({ status: "ready", isPaid: false, summary: s, report: null }).preview!;
    expect(before.reading).toBe(chapters.reading);
    expect(before.turn).toBeUndefined();
    expect(before.turnLead).toContain("그런데 5월부터 말이 달라져요.");
    expect(before.turnLead).toContain("'우리 그만하자'");
    expect(before.turnLead).not.toContain("지침");
    const after = deriveView({ status: "ready", isPaid: true, summary: s, report: null }).preview!;
    expect(after.turn).toBe(chapters.turn);
  });

  it("결제 전에는 저장된 리포트(예전 방식)가 있어도 내려보내지 않음", () => {
    const v = deriveView({ status: "ready", isPaid: false, summary, report });
    expect(v.report).toBeNull();
    expect(v.reportState).toBe("locked");
  });

  it("두 축·방향: 리포트가 있으면 리포트 것, 없으면 요약에 저장한 것. 화면용 요약에서는 부가 필드를 뺌", () => {
    const before = deriveView({ status: "ready", isPaid: false, summary, report: null });
    expect(before.dimensions?.me).toEqual({ anxiety: 0.7, avoidance: 0.3 });
    expect(before.reuniteMode).toBe(true);
    expect(before.summary).not.toHaveProperty("dimensions");
    expect(before.summary).not.toHaveProperty("preview");
    const after = deriveView({ status: "ready", isPaid: true, summary, report });
    expect(after.dimensions?.me).toEqual({ anxiety: 0.6, avoidance: 0.6 });
    expect(after.reuniteMode).toBe(false);
  });
});

describe("멈춘 분석 (analyzing_since)", () => {
  const NOW = Date.parse("2026-11-15T12:00:00Z");
  const ago = (min: number) => new Date(NOW - min * 60_000).toISOString();
  const summary = {
    headline: "h", me: { primary: "anxious", confidence: 0.6 }, partner: { primary: "avoidant", confidence: 0.6 },
    keyFindings: ["a", "b", "c"], teaser: "t",
  } as StoredSummaryT;

  it("무료 요약이 15분 넘게 '분석 중'이면 실패로 보여 줌", () => {
    expect(deriveView({ status: "analyzing", isPaid: false, summary: null, report: null, analyzingSince: ago(16) }, NOW).status).toBe("failed");
    expect(deriveView({ status: "analyzing", isPaid: false, summary: null, report: null, analyzingSince: ago(3) }, NOW).status).toBe("analyzing");
  });
  it("상세 분석이 멈췄으면 failed → 다시 시도 가능", () => {
    expect(deriveView({ status: "analyzing", isPaid: true, summary, report: null, analyzingSince: ago(20) }, NOW).reportState).toBe("failed");
    expect(deriveView({ status: "analyzing", isPaid: true, summary, report: null, analyzingSince: ago(2) }, NOW).reportState).toBe("running");
  });
  it("시각이 비어 있는 '분석 중'(이 칸이 생기기 전 행)도 멈춘 것으로", () => {
    expect(deriveView({ status: "analyzing", isPaid: true, summary, report: null, analyzingSince: null }, NOW).reportState).toBe("failed");
  });
});

describe("예고편 해석 자르기", () => {
  const reading = "상대는 '알겠어'라고만 짧게 답했어요. 하지만 그 짧은 답 아래에는 더 다투면 정말 끝날까 봐 한 발 물러서고 싶은 마음이 있었을 수 있어요. 지친 것과 식은 것은 다른 이야기예요.";
  it("첫 문장은 다 보여 주고 둘째 문장은 중간에서 끊는다", () => {
    const lead = readingLead(reading);
    expect(lead.startsWith("상대는 '알겠어'라고만 짧게 답했어요. 하지만")).toBe(true);
    expect(lead.length).toBeLessThan(reading.length * 0.6);
    expect(lead).not.toContain("지친 것과");
  });
  it("결제 전 화면에는 전체 해석을 보내지 않는다", () => {
    const p = lockPreview({ cycleName: "c", quote: null, hooks: [], reading });
    expect(p).not.toHaveProperty("reading");
    expect(p.readingLead).toBeTruthy();
  });
});
