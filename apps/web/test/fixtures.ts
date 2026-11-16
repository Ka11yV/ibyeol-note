import type { AnalysisOutputLLMT, AnalyzeRequest, CodingOutputT, SegmentInput } from "../src/lib/analysis/schema";

/** 전사본 번호: 구간0 = m1..m3, 구간1 = m4..m5 */
export const segments: SegmentInput[] = [
  {
    label: "갈등 구간",
    messages: [
      { ts: "2024-03-10T21:00:00+09:00", sender: "나", text: "오늘 왜 연락 없었어?", kind: "text" },
      { ts: "2024-03-10T22:40:00+09:00", sender: "상대", text: "바빴어", kind: "text" },
      { ts: "2024-03-10T22:41:00+09:00", sender: "나", text: "서운하다 진짜\n나만 연락하는 것 같아", kind: "text" },
    ],
  },
  {
    label: "최근 대화",
    messages: [
      { ts: "2024-05-21T14:00:00+09:00", sender: "상대", text: "응", kind: "text" },
      { ts: "2024-05-21T20:00:00+09:00", sender: "상대", text: "우리 그만하자", kind: "text" },
    ],
  },
];

export const codingOutput = (): CodingOutputT => ({
  codes: [
    { id: "m1", codes: ["bid", "protest_behavior"] },
    { id: "m2", codes: ["turn_away", "deactivating"] },
    { id: "m3", codes: ["self_disclosure", "reassurance_seeking"] },
    { id: "m5", codes: ["boundary"] },
    { id: "m99", codes: ["contempt"] },   // 없는 번호 → 버려야 함
  ],
});

const ref = (...ids: string[]) => ({ messageIds: ids, why: "근거" });
const guess = (anxiety: number, avoidance: number, evidence: ReturnType<typeof ref>[]) => ({
  primary: "secure" as const,   // 일부러 틀리게 → 2차원으로 보정되는지 확인
  confidence: 0.7,
  dimensions: { anxiety, avoidance },
  scores: { secure: 0.2, anxious: 0.4, avoidant: 0.3, fearful_avoidant: 0.1 },
  strategy: "전략",
  evidence,
});

export function analysisOutput(): AnalysisOutputLLMT {
  return {
    summary: {
      headline: "한쪽이 다가가고 다른 쪽이 물러서는 흐름이었어요.",
      me: { primary: "secure", confidence: 0.1 },
      partner: { primary: "secure", confidence: 0.1 },
      keyFindings: ["a", "b", "c"],
      teaser: "상세 리포트에서 재회 가능성과 다음 걸음을 볼 수 있어요.",
    },
    report: {
      formulation: { overview: "o", keyObservations: ["1", "2", "3"], theoreticalLens: "t" },
      me: guess(0.8, 0.2, [ref("m1"), ref("m3")]),
      partner: guess(0.3, 0.7, [ref("m2"), ref("m77")]),   // m77은 없는 번호
      gottman: {
        interpretation: "i",
        horsemen: [{ type: "stonewalling", who: "상대", severity: "medium", interpretation: "x", evidence: [ref("m4")] }],
        bids: "b", repair: "r",
      },
      dynamic: { name: "추격-철수", description: "d", cycle: ["a", "b", "c"], evidence: [ref("m1", "m3")] },
      relationshipStage: { stage: "terminating", explanation: "e" },
      timeline: [{ period: "2024-03", phase: "friction", note: "n" }],
      breakupHypotheses: [{ hypothesis: "h", likelihood: "medium", theoryBasis: "Gottman" }],
      reunion: { recommendation: "not_recommended", reasoning: "상대가 그만하자고 분명히 말했어요.", positiveSignals: [], redFlags: ["r"] },
      actionPlan: [
        { step: 7, title: "연락 멈추기", detail: "상대의 결정을 존중하고 SNS는 확인하지 마세요.", timing: "지금부터", rationale: "자율성 존중" },
        { step: 8, title: "감정 정리", detail: "일기를 써요.", timing: "2주", rationale: "정서 조절" },
        { step: 9, title: "주변 지지", detail: "믿을 만한 친구와 이야기해요.", timing: "4주", rationale: "사회적 지지" },
      ],
      firstMessage: { draft: "잘 지내?", whyItWorks: "w", avoid: [] },
      selfGrowth: ["불안할 때 한 번 숨 고르기"],
      limitations: ["일부 구간만 봤어요", "대면 대화는 모릅니다"],
      continuation: null,
    },
  };
}

export const statsFixture: AnalyzeRequest["stats"] = {
  range: { start: "2024-01-03T20:01:00+09:00", end: "2024-05-21T20:01:00+09:00", days: 139 },
  totalMessages: 34,
  sessions: 7,
  people: {
    나: { messages: 20, avgLength: 8.9, initiations: 4, initiationRate: 0.57, medianReplyMin: 1, lastWordRate: 0.29, questionRate: 0.33, affection: 4, apology: 1, conflict: 2, laughRate: 0.1, lateNightRate: 0, doubleTextBursts: 3 },
    상대: { messages: 14, avgLength: 7.2, initiations: 3, initiationRate: 0.43, medianReplyMin: 36, lastWordRate: 0.71, questionRate: 0.15, affection: 4, apology: 1, conflict: 1, laughRate: 0.2, lateNightRate: 0.07, doubleTextBursts: 0 },
  },
  monthly: [{ month: "2024-01", counts: { 나: 6, 상대: 6 }, medianReplyMin: { 나: 1, 상대: 1 }, affection: 4, conflict: 0 }],
  coolingSignals: ["상대: 월 메시지 수 4 → 2 (50% 감소)"],
};

export const request = (over: Partial<AnalyzeRequest> = {}): AnalyzeRequest => ({
  stats: statsFixture, segments, clientSafetyFlag: false, ...over,
});
