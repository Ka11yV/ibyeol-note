/**
 * AI 출력 스키마 (명세 9-2) + 서버 입력 페이로드 스키마 (명세 9-1).
 * 이 폴더의 파일은 Vitest·CLI에서도 쓰므로 "@/..." 경로 별칭을 쓰지 않는다.
 */
import { z } from "zod";
import { CODE_KEYS, type Code } from "./codes";
import type { RelationshipMetrics } from "./metrics";

// ───────── 1차: 코딩 (관찰 기록) ─────────

export const CodingOutput = z.object({
  codes: z.array(z.object({
    id: z.string().describe("전사본의 메시지 번호 (예: m12)"),
    codes: z.array(z.enum(CODE_KEYS as [Code, ...Code[]])).min(1).max(4),
  })),
});
export type CodingOutputT = z.infer<typeof CodingOutput>;

// ───────── 2차: 사례 개념화 (AI 출력 형식) ─────────

/** AI는 인용문을 직접 쓰지 않고 메시지 번호만 가리킨다 → 서버가 실제 문장으로 바꾼다 (인용 날조 방지) */
const EvidenceRef = z.object({
  messageIds: z.array(z.string()).min(1).max(3).describe("근거가 되는 전사본 메시지 번호"),
  why: z.string().describe("이 메시지가 왜 근거인지, 어떤 개념에 해당하는지"),
});

const AttachmentType = z.enum(["secure", "anxious", "avoidant", "fearful_avoidant"]);
const Who = z.enum(["나", "상대", "둘 다"]);
const Level = z.enum(["low", "medium", "high"]);
const Score01 = z.number().min(0).max(1);

const KNAPP_STAGES = [
  "initiating", "experimenting", "intensifying", "integrating", "bonding",
  "differentiating", "circumscribing", "stagnating", "avoiding", "terminating",
] as const;

function attachmentGuess<E extends z.ZodTypeAny>(evidence: E) {
  return z.object({
    primary: AttachmentType,
    confidence: Score01,
    dimensions: z.object({
      anxiety: Score01.describe("ECR 애착 불안: 버림받음 걱정, 확인·안심 욕구"),
      avoidance: Score01.describe("ECR 애착 회피: 친밀함·의존에 대한 불편, 거리두기"),
    }),
    scores: z.object({ secure: z.number(), anxious: z.number(), avoidant: z.number(), fearful_avoidant: z.number() }),
    strategy: z.string().describe("관계가 위협받을 때 쓰는 애착 전략(과활성화/비활성화)을 관찰에 근거해 설명"),
    evidence: z.array(evidence).min(2).max(5),
  });
}

function reportShape<E extends z.ZodTypeAny>(evidence: E) {
  return z.object({
    formulation: z.object({
      overview: z.string().describe("사례 개념화: 두 사람 사이에서 무슨 일이 일어났는지 이론에 근거해 종합"),
      keyObservations: z.array(z.string()).min(3).max(5).describe("관찰된 사실. 가능한 한 수치 포함"),
      theoreticalLens: z.string().describe("이 관계를 어떤 이론으로, 왜 그렇게 보는지"),
    }),
    me: attachmentGuess(evidence),
    partner: attachmentGuess(evidence),
    gottman: z.object({
      interpretation: z.string().describe("긍정:부정 비율, 연결 시도 반응, 네 가지 독, 회복 시도를 종합한 해석"),
      horsemen: z.array(z.object({
        type: z.enum(["criticism", "contempt", "defensiveness", "stonewalling"]),
        who: Who,
        severity: Level,
        interpretation: z.string(),
        evidence: z.array(evidence).max(3),
      })).max(4),
      bids: z.string().describe("연결 시도와 반응(다가감/외면/공격) 패턴 해석"),
      repair: z.string().describe("회복 시도가 있었는지, 받아들여졌는지"),
    }),
    dynamic: z.object({
      name: z.string(),
      description: z.string(),
      cycle: z.array(z.string()).min(3).max(6).describe("EFT의 부정적 상호작용 고리를 단계로. 예: 답장이 늦어짐 → 불안 상승 → 확인 요청 → 부담 → 거리두기"),
      evidence: z.array(evidence).max(4),
    }),
    relationshipStage: z.object({
      stage: z.enum(KNAPP_STAGES).describe("Knapp 관계 단계 모델에서 대화 마지막 시점의 단계"),
      explanation: z.string(),
    }),
    timeline: z.array(z.object({
      period: z.string(),
      phase: z.enum(["honeymoon", "stable", "friction", "cooling", "breakup"]),
      note: z.string(),
    })),
    breakupHypotheses: z.array(z.object({
      hypothesis: z.string(),
      likelihood: Level,
      theoryBasis: z.string().describe("이 가설을 뒷받침하는 이론·연구"),
    })).max(3),
    reunion: z.object({
      recommendation: z.enum(["try_carefully", "wait_and_heal_first", "not_recommended"]),
      reasoning: z.string(),
      positiveSignals: z.array(z.string()),
      redFlags: z.array(z.string()),
    }),
    actionPlan: z.array(z.object({
      step: z.number(), title: z.string(), detail: z.string(), timing: z.string(),
      rationale: z.string().describe("이 행동을 권하는 심리학적 근거"),
    })).min(3).max(6),
    firstMessage: z.object({ draft: z.string(), whyItWorks: z.string(), avoid: z.array(z.string()) }).nullable(),
    selfGrowth: z.array(z.string()),
    limitations: z.array(z.string()).min(2).max(4).describe("이 분석의 한계 (보지 못한 맥락, 표본의 한계 등)"),
    continuation: z.string().nullable().describe("<first_reading>의 끊긴 이야기(turn)를 이어 쓰는 3~5문장. <first_reading>이 없으면 null"),
  });
}

export const Summary = z.object({
  headline: z.string(),
  me: z.object({ primary: AttachmentType, confidence: Score01 }),
  partner: z.object({ primary: AttachmentType, confidence: Score01 }),
  keyFindings: z.array(z.string()).length(3),
  teaser: z.string(),
});

const Dimensions = z.object({
  anxiety: Score01.describe("ECR 애착 불안: 버림받음 걱정, 확인·안심 욕구"),
  avoidance: Score01.describe("ECR 애착 회피: 친밀함·의존에 대한 불편, 거리두기"),
});

/**
 * 결제 전 '노트의 앞 장들' (무료 요약과 같은 호출에서 만든다).
 * 1장(되풀이한 고리)은 통째로 보여 주고, 2장(그 사람의 마음)은 이야기가 바뀌는 문장(turn)에서 끊는다.
 * 3장부터는 질문과 그 장에서 다시 읽을 대화의 날짜만 보인다.
 */
const PreviewLLM = z.object({
  cycleName: z.string().describe("두 사람이 되풀이한 갈등 고리의 짧은 이름, 6~16자, 띄어 쓴 구 (예: 확인할수록 멀어지는 고리)"),
  cycle: z.object({
    intro: z.string().describe("이 고리가 언제, 어떤 장면에서 시작되는지 2문장"),
    steps: z.array(z.object({
      who: z.enum(["나", "상대"]),
      text: z.string().describe("이 단계에서 그 사람이 한 행동과 그 아래 마음, 1~2문장"),
      quoteId: z.string().describe("이 단계를 보여 주는 실제 메시지 번호 하나 (예: m12). <transcript>에 있는 번호만"),
    })).min(3).max(5),
    meaning: z.string().describe("이 고리가 두 사람에게 남긴 것, 왜 같은 자리로 돌아왔는지 2~3문장. 누구 탓도 하지 않게"),
  }),
  quoteId: z.string().describe("상대의 속마음이 가장 잘 비치는 '상대' 메시지 번호 하나 (예: m12). <transcript>에 있는 번호만"),
  reading: z.string().describe("그 메시지를 보낸 사람이 그때 느꼈을 마음을 3~4문장으로 읽은 해석. 겉으로 한 말과 그 아래 마음을 구분해서"),
  turn: z.string().describe("이야기가 바뀌는 지점을 여는 2문장. 대화의 다른 시점(날짜)과 그때의 실제 말을 짚으며 시작하고, 해석은 상세 리포트로 넘긴다"),
  hooks: z.array(z.string()).length(3).describe("상세 리포트에서 풀어 줄 질문 3개. 이 대화에 맞춘 구체적 질문, 답은 쓰지 않음"),
  hookRefs: z.array(z.array(z.string()).min(1).max(3)).length(3).describe("hooks 각각의 근거가 되는 실제 메시지 번호 1~3개 (hooks와 같은 순서)"),
});

/** 무료 요약 (작은 모델, 결제 전): 요약 + 두 사람의 애착 두 축 + 결제 안내용 예고편 */
export const SummaryOutputLLM = Summary.extend({
  dimensions: z.object({ me: Dimensions, partner: Dimensions }),
  preview: PreviewLLM,
});
export type SummaryOutputLLMT = z.infer<typeof SummaryOutputLLM>;

/** 부분 수정 응답 */
export const RepairOutput = z.object({ fixes: z.array(z.object({ id: z.string(), text: z.string() })) });

export const AnalysisOutputLLM = z.object({ summary: Summary, report: reportShape(EvidenceRef) });
export type AnalysisOutputLLMT = z.infer<typeof AnalysisOutputLLM>;
export type EvidenceRefT = z.infer<typeof EvidenceRef>;

// ───────── 저장·화면용 ─────────

export const Evidence = z.object({
  quote: z.string(),                         // 예전 형식: 여러 메시지를 " / "로 이은 문자열
  quotes: z.array(z.string()).optional(),    // 메시지 하나씩 (말풍선 하나씩 보여 주기)
  sender: z.enum(["나", "상대"]),
  why: z.string(),
});
export type EvidenceT = z.infer<typeof Evidence>;

type StoredReportBase = z.infer<ReturnType<typeof reportShape<typeof Evidence>>>;
export type ReportT = StoredReportBase & {
  version: 2;
  /** 코딩 결과를 코드로 집계한 수치 (AI가 아니라 서버가 계산) */
  metrics: RelationshipMetrics;
  /** 분석 방향. 'reunite'면 재회 모드로 쓴 리포트 (예전 결과에는 없음) */
  mode?: "reunite" | "default";
};
export type SummaryT = z.infer<typeof Summary>;
type DimsT = z.infer<typeof Dimensions>;
/** DB에 저장하는 요약. 결제 전 화면에 쓸 두 축과 분석 방향을 함께 둔다 (예전 결과에는 없음) */
export type Goal = "reunite" | "understand" | "move_on";
/** 결제 안내용 예고편. quote는 메시지 번호를 실제 문장으로 바꾼 것 (리포트의 근거 인용과 같은 수준) */
export interface PreviewT {
  cycleName: string; quote: { text: string; sender: "나" | "상대" } | null; hooks: string[];
  /** 그 말에 담긴 마음 해석. 1장이 있는 새 형식은 통째로 보여 주고, 예전 형식은 앞부분만(readingLead) */
  reading?: string;
  /** 화면용: 해석의 앞부분 (예전 형식, 문장 중간에서 끊김). 서버가 만든다 */
  readingLead?: string;
  /** 1장: 되풀이한 고리 (결제 전에도 통째로) */
  cycle?: {
    intro: string;
    steps: { who: "나" | "상대"; text: string; quote: { text: string; sender: "나" | "상대" } | null }[];
    meaning: string;
  };
  /** 2장 끝: 이야기가 바뀌는 문장. 저장은 전체, 결제 전 화면에는 앞부분만(turnLead) */
  turn?: string;
  turnLead?: string;
  /** 3장부터: 질문마다 다시 읽을 대화의 날짜 ("10월 17일") */
  hookDates?: string[][];
}
export type StoredSummaryT = SummaryT & {
  dimensions?: { me: DimsT; partner: DimsT };
  mode?: "reunite" | "default";
  goal?: Goal;
  preview?: PreviewT;
};
export interface AnalysisOutputT { summary: SummaryT; report: ReportT }

// ───────── 서버 입력 ─────────

const Speaker = z.enum(["나", "상대"]);
// people/monthly의 키가 "나"/"상대"로만 되어 있는지 검사 → 실명이 섞인 통계는 거부
const ByWho = <T extends z.ZodTypeAny>(v: T) => z.object({ 나: v, 상대: v }).strict();
const nullableNum = z.number().nullable();

const PersonStats = z.object({
  messages: z.number(), avgLength: z.number(), initiations: z.number(), initiationRate: z.number(),
  medianReplyMin: nullableNum, lastWordRate: z.number(), questionRate: z.number(),
  affection: z.number(), apology: z.number(), conflict: z.number(), laughRate: z.number(),
  lateNightRate: z.number(), doubleTextBursts: z.number(),
  chaseCount: z.number().optional(), slowReplyRate: z.number().optional(), shortReplyToLongRate: z.number().optional(),
  breakupMentions: z.number().optional(), breakupWalkbacks: z.number().optional(),
}).strict();

export const ChatStatsSchema = z.object({
  range: z.object({ start: z.string().max(40), end: z.string().max(40), days: z.number() }).strict(),
  totalMessages: z.number(),
  sessions: z.number(),
  people: ByWho(PersonStats),
  monthly: z.array(z.object({
    month: z.string().regex(/^\d{4}-\d{2}$/),
    counts: ByWho(z.number()),
    medianReplyMin: ByWho(nullableNum),
    affection: z.number(),
    conflict: z.number(),
  }).strict()).max(600),
  coolingSignals: z.array(z.string().max(200)).max(20),
}).strict();

export const MAX_SEGMENTS = 12;
export const MAX_SEGMENT_MESSAGES = 200;
export const MAX_MESSAGE_CHARS = 2000;

export const SegmentSchema = z.object({
  label: z.string().max(30),
  messages: z.array(z.object({
    ts: z.string().max(40),
    sender: Speaker,
    text: z.string().max(MAX_MESSAGE_CHARS),
    kind: z.string().max(20),
  }).strict()).max(MAX_SEGMENT_MESSAGES),
}).strict();

export const UserContextSchema = z.object({
  status: z.enum(["breakup", "dating"]),
  breakupReason: z.string().max(300).optional(),
  goal: z.enum(["reunite", "understand", "move_on"]).optional(),
}).strict();

export const AnalyzeRequestSchema = z.object({
  stats: ChatStatsSchema,
  segments: z.array(SegmentSchema).min(1).max(MAX_SEGMENTS),
  userContext: UserContextSchema.optional(),
  /** 브라우저가 전체 대화에서 감지한 자해 표현 여부 (서버도 segments로 다시 검사) */
  clientSafetyFlag: z.boolean().default(false),
}).strict();

export type AnalyzeRequest = z.infer<typeof AnalyzeRequestSchema>;
export type SegmentInput = z.infer<typeof SegmentSchema>;
export type UserContext = z.infer<typeof UserContextSchema>;

// ───────── 답장 도우미 ─────────

export const REPLY_SITUATIONS = ["after_silence", "right_after_breakup", "ongoing_talk", "other"] as const;

/** 브라우저 → 서버. 받은 메시지는 브라우저에서 개인정보를 가린 뒤 보낸다. 서버는 저장하지 않는다 */
export const ReplyHelpRequestSchema = z.object({
  partnerMessage: z.string().trim().min(1).max(1500),
  situation: z.enum(REPLY_SITUATIONS),
  myDraft: z.string().trim().max(800).optional(),
  clientSafetyFlag: z.boolean().default(false),
});
export type ReplyHelpRequest = z.infer<typeof ReplyHelpRequestSchema>;

export const REPLY_STANCES = ["reply_warmly", "reply_lightly", "wait_then_reply", "respect_boundary", "safety_first"] as const;

export const ReplyHelpOutput = z.object({
  reading: z.string().describe("이 메시지가 어떤 마음에서 왔을 수 있는지. 상대의 애착 성향과 두 사람의 반복된 고리에 비추어 2~4문장. 단정하지 않음"),
  stance: z.enum(REPLY_STANCES).describe("어떻게 답하면 좋을지 한 가지"),
  stanceReason: z.string().describe("그렇게 권하는 이유 1~2문장. 두 사람의 분석 내용을 근거로"),
  timing: z.string().describe("언제 답하면 좋을지 한 문장"),
  drafts: z.array(z.object({
    tone: z.string().describe("이 답장의 결을 짧게 (예: 가볍게, 담백하게)"),
    text: z.string().describe("상대에게 그대로 보낼 수 있는 카톡 답장. 1~3문장"),
    why: z.string().describe("이 답이 이 상대에게 맞는 이유 한 문장"),
  })).max(3).describe("respect_boundary·safety_first이면 비우거나 정중한 마무리 한 개만"),
  avoid: z.array(z.string()).max(4).describe("이 상대에게 지금 보내면 안 좋은 말 2~4개"),
  afterReply: z.string().describe("답장을 보낸 뒤, 답이 오거나 오지 않을 때 어떻게 하면 좋을지 1~2문장"),
  draftFeedback: z.string().nullable().describe("사용자가 써 둔 답장이 있으면 그에 대한 피드백, 없으면 null"),
});
export type ReplyHelpOutputT = z.infer<typeof ReplyHelpOutput>;
