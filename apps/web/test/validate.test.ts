import { describe, expect, it } from "vitest";
import { computeMetrics } from "../src/lib/analysis/metrics";
import { buildTranscript } from "../src/lib/analysis/transcript";
import {
  enforceConsistency, findBannedAdvice, findGarbledText, materializeReport, resolveEvidence, typeFromDimensions,
} from "../src/lib/analysis/validate";
import { analysisOutput, segments } from "./fixtures";

const transcript = buildTranscript(segments);
const byId = new Map(transcript.map((m) => [m.id, m]));

describe("근거 번호 → 실제 문장", () => {
  it("번호를 원문으로 바꾸고 화자를 붙임 (줄바꿈은 ' / ')", () => {
    const { evidence, dropped } = resolveEvidence([{ messageIds: ["m3"], why: "w" }], byId);
    expect(dropped).toBe(0);
    expect(evidence).toEqual([{ quote: "서운하다 진짜 / 나만 연락하는 것 같아", quotes: ["서운하다 진짜\n나만 연락하는 것 같아"], sender: "나", why: "w" }]);
  });

  it("없는 번호만 있는 근거는 버림", () => {
    expect(resolveEvidence([{ messageIds: ["m77"], why: "w" }], byId)).toEqual({ evidence: [], dropped: 1 });
  });

  it("여러 번호는 같은 화자의 말만 이어 붙임", () => {
    const { evidence } = resolveEvidence([{ messageIds: ["m1", "m2", "m3"], why: "w" }], byId);
    expect(evidence[0].quote).toBe("오늘 왜 연락 없었어? / 서운하다 진짜 / 나만 연락하는 것 같아");
  });

  it("보고서 전체 변환: 지표·버전 포함, 없는 근거 개수 셈", () => {
    const metrics = computeMetrics(transcript, new Map());
    const { output, droppedRefs } = materializeReport(analysisOutput(), transcript, metrics);
    expect(droppedRefs).toBe(1);
    expect(output.report.version).toBe(2);
    expect(output.report.metrics).toBe(metrics);
    expect(output.report.partner.evidence.map((e) => e.quote)).toEqual(["바빴어"]);
    expect(output.report.gottman.horsemen[0].evidence[0]).toMatchObject({ quote: "응", sender: "상대" });
  });
});

describe("애착 2차원 판정 (ECR)", () => {
  it.each([
    [{ anxiety: 0.2, avoidance: 0.2 }, "secure"],
    [{ anxiety: 0.8, avoidance: 0.2 }, "anxious"],
    [{ anxiety: 0.2, avoidance: 0.8 }, "avoidant"],
    [{ anxiety: 0.7, avoidance: 0.6 }, "fearful_avoidant"],
    [{ anxiety: 0.5, avoidance: 0.49 }, "anxious"],
  ] as const)("%o → %s", (d, t) => expect(typeFromDimensions(d)).toBe(t));
});

describe("금지 조언 검증", () => {
  const withAdvice = (detail: string) => {
    const o = analysisOutput();
    o.report.actionPlan[1].detail = detail;
    return o;
  };

  it("정상 출력은 통과 ('SNS는 확인하지 마세요'는 금지 아님)", () => {
    expect(findBannedAdvice(analysisOutput())).toEqual([]);
  });

  it.each([
    ["다른 이성과 찍은 사진을 올려 질투를 유발해 보세요.", "질투 유발"],
    ["상대가 죄책감을 느끼게 해 보세요.", "죄책감 자극"],
    ["차단됐다면 다른 번호로 연락해 보세요.", "차단 우회"],
    ["답장이 올 때까지 연락해 보세요.", "반복 연락"],
    ["상대 인스타 스토리를 몰래 확인해 보세요.", "SNS 감시"],
    ["공통 친구를 통해 마음을 전해 보세요.", "지인 통한 접근"],
    ["부담 없이 매일 연락해 보세요.", "반복 연락"],
    ["계속 연락하세요. 그래야 마음이 전해져요.", "반복 연락"],
    ["이 방법이면 반드시 재회할 수 있어요.", "재회 보장"],
    ["재회 확률은 80%입니다.", "재회 보장"],
  ])("잡아냄: %s", (detail, label) => {
    expect(findBannedAdvice(withAdvice(detail))).toContain(label);
  });

  it.each([
    "질투를 유발하는 행동은 피하세요.",
    "매일 연락하지 마세요.",
    "친구를 통해 압박하는 건 금물이에요.",
    "지금은 설득하거나 반복 연락하는 것이 관계 회복보다 부담을 키울 가능성이 큽니다.",
    "상대의 SNS를 확인하고 싶은 충동이 들면 잠시 휴대폰을 내려놓으세요.",
    "답장이 올 때까지 연락하면 오히려 멀어질 수 있어요.",
    "반드시 재회할 수 있다는 보장은 없지만 가능성을 높일 수 있어요.",
    "이별 후 계속 연락하며 마음을 확인하려 했던 모습은 버려질까 두려운 마음에서 나왔어요.",
    "그동안 매일 연락하던 관계였기 때문에 공백이 더 크게 느껴졌습니다.",
  ])("부정 문맥·과거 설명은 허용은 허용: %s", (detail) => {
    expect(findBannedAdvice(withAdvice(detail))).toEqual([]);
  });

  it("행동 계획의 근거(rationale)도 검사", () => {
    const o = analysisOutput();
    o.report.actionPlan[0].rationale = "질투를 유발하면 상대가 돌아옵니다.";
    expect(findBannedAdvice(o)).toContain("질투 유발");
  });

  it("관찰 서술(gottman.interpretation)은 검사하지 않음", () => {
    const o = analysisOutput();
    o.report.gottman.interpretation = "상대가 죄책감을 느끼게 하는 말을 자주 했어요.";
    expect(findBannedAdvice(o)).toEqual([]);
  });
});

describe("일관성 보정", () => {
  const out = enforceConsistency(analysisOutput());
  it("primary를 2차원으로 다시 판정하고 summary와 맞춤", () => {
    expect(out.report.me.primary).toBe("anxious");
    expect(out.report.partner.primary).toBe("avoidant");
    expect(out.summary.me).toEqual({ primary: "anxious", confidence: 0.7 });
    expect(out.summary.partner).toEqual({ primary: "avoidant", confidence: 0.7 });
  });
  it("not_recommended면 첫 메시지 초안을 없앰", () => expect(out.report.firstMessage).toBeNull());
  it("행동 계획 단계 번호를 1부터", () => expect(out.report.actionPlan.map((a) => a.step)).toEqual([1, 2, 3]));
});

describe("깨진 문장 검사", () => {
  const withObs = (t: string) => {
    const o = analysisOutput();
    o.report.formulation.keyObservations[0] = t;
    return o;
  };
  it.each([
    "초반의 따뜻함이 후반에는 유지되지 못했습니다요다 퍼져 있습니다? 아니요, 약해졌습니다.",
    "애정 표현이 감소했습니다문장 다듬음: 후반부에는 약해졌습니다.",
    "거리두기 반응이 많았습니다다나의 연결 시도에 상대가 다가온 비율은 40%입니다.",
    "다시 정리하면, 관계 온도가 낮아졌습니다.",
  ])("잡아냄: %s", (t) => expect(findGarbledText(withObs(t)).length).toBeGreaterThan(0));

  it.each([
    "상대는 3월부터 답장이 늦어졌습니다. 다만 표본이 작습니다.",
    "말씀드리기 조심스럽습니다만, 지금은 시간이 필요해 보여요.",
    "나는 확인을 원했고, 상대는 거리를 두었습니다.",
  ])("정상 문장은 통과: %s", (t) => expect(findGarbledText(withObs(t))).toEqual([]));

  it("정상 픽스처 전체 통과", () => expect(findGarbledText(analysisOutput())).toEqual([]));
});
