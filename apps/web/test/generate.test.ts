import { describe, expect, it, vi } from "vitest";
import { AnalysisFailedError, generateAnalysis, type CallModel, type ModelRequest } from "../src/lib/analysis/generate";
import { fitSegments } from "../src/lib/analysis/fit";
import { AnalyzeRequestSchema } from "../src/lib/analysis/schema";
import { analysisOutput, codingOutput, request, segments, statsFixture } from "./fixtures";

const ok = (o: unknown) => ({ ok: true as const, text: JSON.stringify(o) });

/** 코딩/개념화 호출을 schemaName으로 나눠 응답하는 가짜 모델 */
type Res = ReturnType<typeof ok> | { ok: true; text: string } | { ok: false; reason: "refusal" | "error" };
function fake(opts: { coding?: Res[]; analysis?: Res[]; repair?: Res[] } = {}) {
  const coding = [...(opts.coding ?? [ok(codingOutput())])];
  const analysis = [...(opts.analysis ?? [ok(analysisOutput())])];
  const repair = [...(opts.repair ?? [ok({ fixes: [] })])];
  return vi.fn<CallModel>(async (req) => {
    const q = req.schemaName === "relationship_coding" ? coding : req.schemaName === "relationship_repair" ? repair : analysis;
    return q.length > 1 ? q.shift()! : q[0];
  });
}
const calls = (f: ReturnType<typeof fake>, name: string) =>
  f.mock.calls.map((c) => c[0] as ModelRequest).filter((r) => r.schemaName === name);

describe("generateAnalysis (2단계)", () => {
  it("코딩 → 지표 → 개념화 → 후처리", async () => {
    const f = fake();
    const r = await generateAnalysis(request(), f);
    expect(calls(f, "relationship_coding")).toHaveLength(1);
    expect(calls(f, "relationship_analysis")).toHaveLength(1);
    expect(r.meta).toEqual({ codingAttempts: 1, analysisAttempts: 1, repairCalls: 0, droppedRefs: 1, unknownCodeIds: 1, failures: [] });
    expect(r.output.report.metrics.codeCounts["나"].protest_behavior).toBe(1);
    expect(r.output.report.metrics.bidResponses["상대"]).toMatchObject({ away: 1, total: 1 });
    expect(r.output.report.me.primary).toBe("anxious");
    expect(r.output.report.firstMessage).toBeNull();
  });

  it("코딩 단계는 원문 전사본만, 개념화 단계는 코드가 붙은 전사본 + 지표", async () => {
    const f = fake();
    await generateAnalysis(request({ userContext: { status: "breakup", goal: "reunite" } }), f);
    const codingInput = calls(f, "relationship_coding")[0].turns[0].content;
    expect(codingInput).toContain("m1 2024-03-10 21:00 나: 오늘 왜 연락 없었어?\n");
    expect(codingInput).not.toContain("⟨");
    const analysisInput = calls(f, "relationship_analysis")[0].turns[0].content;
    expect(analysisInput).toContain("⟨bid, protest_behavior⟩");
    expect(analysisInput).toContain("<coding_metrics>");
    expect(analysisInput).toContain("다시 만나고 싶음");
    expect(calls(f, "relationship_coding")[0].effort).toBe("low");
  });

  it("코딩 스키마 실패 → 재시도", async () => {
    const f = fake({ coding: [{ ok: true, text: "{}" } as never, ok(codingOutput())] });
    const r = await generateAnalysis(request(), f);
    expect(r.meta.codingAttempts).toBe(2);
    expect(r.meta.failures).toEqual(["coding:schema"]);
  });

  it("코딩이 계속 실패하면 개념화까지 가지 않고 실패", async () => {
    const f = fake({ coding: [{ ok: true, text: "x" } as never] });
    await expect(generateAnalysis(request(), f)).rejects.toBeInstanceOf(AnalysisFailedError);
    expect(calls(f, "relationship_analysis")).toHaveLength(0);
  });

  it("금지 조언 → 걸린 문장만 고침 (전체 재작성 없음)", async () => {
    const bad = analysisOutput();
    bad.report.actionPlan[0].detail = "상대가 질투하게 만들어 보세요.";
    const f = fake({ analysis: [ok(bad)], repair: [ok({ fixes: [{ id: "f1", text: "내 마음을 차분히 정리해 보세요." }] })] });
    const r = await generateAnalysis(request(), f);
    expect(r.meta).toMatchObject({ analysisAttempts: 1, repairCalls: 1, failures: ["analysis:banned_advice:질투 유발"] });
    expect(calls(f, "relationship_analysis")).toHaveLength(1);
    const repairInput = calls(f, "relationship_repair")[0].turns[0].content;
    expect(repairInput).toContain('problem="advice"');
    expect(repairInput).toContain("질투하게 만들어 보세요");
    expect(repairInput).not.toContain("오늘 왜 연락 없었어");   // 대화 원문은 보내지 않음
    expect(r.output.report.actionPlan[0].detail).toBe("내 마음을 차분히 정리해 보세요.");
  });

  it("깨진 문장 → 걸린 문장만 고침", async () => {
    const bad = analysisOutput();
    bad.report.formulation.overview = "멀어졌습니다다시 정리하면 그렇습니다.";
    const f = fake({ analysis: [ok(bad)], repair: [ok({ fixes: [{ id: "f1", text: "두 사람은 조금씩 멀어졌습니다." }] })] });
    const r = await generateAnalysis(request(), f);
    expect(r.meta).toMatchObject({ analysisAttempts: 1, repairCalls: 1, failures: ["analysis:garbled_text"] });
    expect(calls(f, "relationship_repair")[0].turns[0].content).toContain('problem="broken"');
    expect(r.output.report.formulation.overview).toBe("두 사람은 조금씩 멀어졌습니다.");
  });

  it("분석 용어(코딩·전사본)는 쉬운 말로 고침", async () => {
    const bad = analysisOutput();
    bad.report.formulation.keyObservations[0] = "전사본 코딩에서 긍정 코드는 내가 73개였습니다.";
    const f = fake({ analysis: [ok(bad)], repair: [ok({ fixes: [{ id: "f1", text: "분석한 대화에서 내 긍정적인 반응은 73번이었습니다." }] })] });
    const r = await generateAnalysis(request(), f);
    expect(r.meta).toMatchObject({ analysisAttempts: 1, repairCalls: 1, failures: ["analysis:jargon"] });
    expect(calls(f, "relationship_repair")[0].turns[0].content).toContain('problem="jargon"');
    expect(r.output.report.formulation.keyObservations[0]).toBe("분석한 대화에서 내 긍정적인 반응은 73번이었습니다.");
  });

  it("고쳐도 계속 걸리면 전체를 다시 쓰게 함", async () => {
    const bad = analysisOutput();
    bad.report.actionPlan[0].detail = "상대가 질투하게 만들어 보세요.";
    const stillBad = ok({ fixes: [{ id: "f1", text: "질투를 유발해 보세요." }] });
    const f = fake({ analysis: [ok(bad), ok(analysisOutput())], repair: [stillBad] });
    const r = await generateAnalysis(request(), f);
    expect(r.meta).toMatchObject({ analysisAttempts: 2, repairCalls: 2 });
    expect(calls(f, "relationship_analysis")[1].turns[2].content).toContain("전체 JSON을 다시");
  });

  it("개념화가 3번 모두 실패하면 AnalysisFailedError", async () => {
    const f = fake({ analysis: [{ ok: true, text: "not json" }] });
    await expect(generateAnalysis(request(), f)).rejects.toBeInstanceOf(AnalysisFailedError);
    expect(calls(f, "relationship_analysis")).toHaveLength(3);
  });

  it("모델 거절은 바로 실패", async () => {
    const f = fake({ coding: [{ ok: false, reason: "refusal" }] });
    await expect(generateAnalysis(request(), f)).rejects.toMatchObject({ reason: "coding:refusal" });
    expect(f).toHaveBeenCalledTimes(1);
  });

  it("자해 표현 감지 (서버 검사 + 브라우저 신호)", async () => {
    const segs = [{ label: "최근 대화", messages: [{ ts: "2024-05-21T20:00:00+09:00", sender: "나" as const, text: "요즘 사라지고 싶어", kind: "text" }] }];
    expect((await generateAnalysis(request({ segments: segs }), fake({ coding: [ok({ codes: [] })] }))).safetyFlag).toBe(true);
    expect((await generateAnalysis(request({ clientSafetyFlag: true }), fake())).safetyFlag).toBe(true);
  });
});

describe("fitSegments", () => {
  it("넘치면 오래된 갈등 구간부터 버리고, 최근 대화는 남김", () => {
    const long = { label: "갈등 구간", messages: Array.from({ length: 50 }, (_, i) => ({ ts: "t", sender: "나" as const, text: "가".repeat(100) + i, kind: "text" })) };
    const out = fitSegments([long, ...segments], 3000);
    expect(out.map((s) => s.label)).toEqual(["갈등 구간", "최근 대화"]);
    expect(out[0].messages[0].text).toBe("오늘 왜 연락 없었어?");
  });

  it("긴 메시지는 잘라냄", () => {
    const seg = [{ label: "최근 대화", messages: [{ ts: "t", sender: "나" as const, text: "가".repeat(1000), kind: "text" }] }];
    expect(fitSegments(seg)[0].messages[0].text.length).toBe(401);
  });
});

describe("요청 페이로드 검증", () => {
  it("정상 요청 통과", () => expect(AnalyzeRequestSchema.safeParse(request()).success).toBe(true));
  it("통계에 실명 키가 있으면 거부", () => {
    const people = { 김민지: statsFixture.people["나"], 규민: statsFixture.people["상대"] };
    expect(AnalyzeRequestSchema.safeParse(request({ stats: { ...statsFixture, people } as never })).success).toBe(false);
  });
  it("화자가 나/상대가 아니면 거부", () => {
    const segs = [{ label: "x", messages: [{ ts: "t", sender: "김민지", text: "a", kind: "text" }] }];
    expect(AnalyzeRequestSchema.safeParse(request({ segments: segs as never })).success).toBe(false);
  });
  it("모르는 필드(원문 등)는 거부", () => {
    expect(AnalyzeRequestSchema.safeParse({ ...request(), raw: "원문" }).success).toBe(false);
  });
});
