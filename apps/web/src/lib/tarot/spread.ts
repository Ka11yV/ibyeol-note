/**
 * 타로 5장 뽑기 — 질문 종류, 상황, 자리 이름, 무료로 보여 줄 카드 뜻 고르기.
 * 브라우저와 서버가 함께 쓴다.
 */
import { z } from "zod";
import type { Reading } from "./cards";
import { CARDS } from "./deck";

export const TAROT_KINDS = ["their_heart", "reunion", "for_me", "custom"] as const;
export const TAROT_SITUATIONS = ["broke_up", "no_contact", "blocked", "dating"] as const;
export type TarotKind = (typeof TAROT_KINDS)[number];
export type TarotSituation = (typeof TAROT_SITUATIONS)[number];

export const KIND_LABEL: Record<TarotKind, string> = {
  their_heart: "그 사람의 마음은?",
  reunion: "우리 다시 이어질까?",
  for_me: "지금 나에게 필요한 건?",
  custom: "직접 물어볼래요",
};

export const SITUATION_LABEL: Record<TarotSituation, string> = {
  broke_up: "헤어졌어요",
  no_contact: "연락이 끊겼어요",
  blocked: "차단당했어요",
  dating: "만나는 중이에요",
};

/**
 * 다섯 자리 (2026-11-19부터): 나의 현재 · 상대의 현재 · 재회를 방해하는 것 · 해결책 · 우리의 미래.
 * 앞 세 자리 / 뒤 두 자리로 나눈 이름은 예전 결제 화면 코드가 쓴다 (지금은 다섯 장 모두 무료).
 */
export const POSITIONS = ["나의 현재", "상대의 현재", "재회를 방해하는 것"] as const;
export const EXTRA_POSITIONS = ["해결책", "우리의 미래"] as const;
export const ALL_POSITIONS = [...POSITIONS, ...EXTRA_POSITIONS] as const;
/** 자리마다 무엇을 읽는지 (화면 설명·프롬프트) */
export const POSITION_DESC: Record<(typeof ALL_POSITIONS)[number], string> = {
  "나의 현재": "내가 이 관계를 바라보는 시선",
  "상대의 현재": "그 사람이 이 관계를 바라보는 시선",
  "재회를 방해하는 것": "관계의 문제점, 다시 이어지는 걸 막는 바깥의 일",
  "해결책": "다시 이어지기 위해 가져야 할 마음가짐과 행동",
  "우리의 미래": "아무것도 하지 않을 때 마주할 미래",
};
/** 카드를 고를 때 위에 놓이는 자리 칸의 짧은 이름 */
export const POSITION_SHORT = ["나의 현재", "상대의 현재", "방해하는 것", "해결책", "우리의 미래"] as const;

export interface DrawnCard { n: number; reversed: boolean }

/** 예전 기록은 3장, 지금은 5장 */
export const DrawnCardsSchema = z.array(z.object({ n: z.number().int().min(0).max(77), reversed: z.boolean() })).min(3).max(5);

/** 무료로 보여 줄 뜻: 질문 종류에 맞는 해석 (차단 상황의 재회 질문은 재회 해석 대신 연애 해석) */
export function freeMeaning(card: DrawnCard, kind: TarotKind, situation: TarotSituation): string {
  const c = CARDS[card.n];
  const r: Reading = card.reversed ? c.reversed : c.upright;
  if (kind === "for_me") return r.general;
  if (kind === "reunion" && situation !== "blocked") return r.reunion;
  return r.love;
}

/**
 * 카드 뽑기 전에 고르는 짧은 상황 (모두 선택). 풀이가 이 사람의 사실로 읽히게 한다.
 * 고른 값은 정해진 보기 중 하나뿐이라 자유 글이 없고, 풀이에서 지어낸 사실 대신 이 사실만 쓴다.
 */
export const CONTEXT_OPTIONS = {
  together: { lt3m: "3개월 안", "3to12m": "3개월~1년", "1to3y": "1~3년", gt3y: "3년 넘게" },
  since: { lt1w: "일주일 안", "1to4w": "1~4주", "1to6m": "1~6개월", gt6m: "6개월 넘게" },
  ender: { me: "내가", them: "그 사람이", mutual: "함께 정했어요", faded: "흐지부지 멀어졌어요" },
  feeling: { miss: "그리움", regret: "후회", anger: "화", anxiety: "불안", numb: "멍함" },
} as const;
type Opt<K extends keyof typeof CONTEXT_OPTIONS> = keyof (typeof CONTEXT_OPTIONS)[K];
const optEnum = <K extends keyof typeof CONTEXT_OPTIONS>(k: K) =>
  z.enum(Object.keys(CONTEXT_OPTIONS[k]) as [Opt<K> & string, ...(Opt<K> & string)[]]);
export const TarotContextSchema = z.object({
  together: optEnum("together").optional(),
  since: optEnum("since").optional(),
  ender: optEnum("ender").optional(),
  feeling: optEnum("feeling").optional(),
}).strict();
export type TarotContext = z.infer<typeof TarotContextSchema>;
export const CONTEXT_QUESTION: Record<keyof TarotContext, string> = {
  together: "만난 기간", since: "헤어진 지", ender: "끝을 먼저 말한 사람", feeling: "지금 가장 힘든 마음",
};

/** 프롬프트용: 고른 것만 한 줄씩 (없으면 null) */
export function contextLines(c: TarotContext | null | undefined): string | null {
  if (!c) return null;
  const lines = (Object.keys(CONTEXT_QUESTION) as (keyof TarotContext)[])
    .filter((k) => c[k])
    .map((k) => `${CONTEXT_QUESTION[k]}: ${(CONTEXT_OPTIONS[k] as Record<string, string>)[c[k] as string]}`);
  return lines.length ? lines.join("\n") : null;
}

export const TarotCreateSchema = z.object({
  kind: z.enum(TAROT_KINDS),
  situation: z.enum(TAROT_SITUATIONS),
  context: TarotContextSchema.optional(),
  question: z.string().trim().max(200).optional(),
  clientSafetyFlag: z.boolean().default(false),
}).refine((v) => v.kind !== "custom" || !!v.question, { message: "직접 묻기는 질문이 필요해요", path: ["question"] });
export type TarotCreate = z.infer<typeof TarotCreateSchema>;

/** 예전 깊은 풀이 (3장, 짧은 형식) — 이미 저장된 결과를 보여 주기 위해 남겨 둔다 */
export const TarotDeepOutputV1 = z.object({
  headline: z.string(),
  positions: z.array(z.object({ position: z.enum(POSITIONS), text: z.string() })).length(3),
  answer: z.string(), advice: z.string(), closing: z.string(),
});
export type TarotDeepV1 = z.infer<typeof TarotDeepOutputV1>;

/** 깊은 풀이 (AI) — 카드 상징, 자리별 긴 풀이, 카드 사이의 이야기, 그 사람의 마음, 구체적 행동 */
export const TarotDeepOutput = z.object({
  headline: z.string().describe("카드 전체가 함께 말하는 흐름을 한 문장으로"),
  overview: z.string().describe("전체 흐름 3~4문장"),
  cards: z.array(z.object({
    position: z.enum(ALL_POSITIONS),
    symbol: z.string().describe("이 카드 그림 속 상징 한두 가지와 그 뜻 1~2문장 (예: 별 카드의 두 물줄기)"),
    reading: z.string().describe("이 자리에서 이 카드가 질문에 대해 말하는 것 4~5문장"),
  })).min(3).max(5),
  interplay: z.string().describe("카드들이 서로 어떻게 이어지고 부딪히는지 3~4문장"),
  theirHeart: z.string().nullable().describe("'그 사람의 마음' 카드를 중심으로 상대의 마음을 읽은 3~4문장, 단정 금지. 그 자리가 없으면 null"),
  verdictWhy: z.string().describe("<verdict>의 판정이 왜 그렇게 나왔는지 2문장. 어떤 자리의 어떤 카드 때문인지 카드 이름으로 짚는다"),
  answer: z.string().describe("질문에 대한 카드의 답 4~6문장. 첫 문장에서 판정을 분명히 말하고, '~하면 ~쪽' 조건과 '먼저 ~, 그다음 ~' 단계로 구체화. 확률·날짜·장담 없이"),
  advice: z.array(z.string()).length(3).describe("지금 해 볼 수 있는 구체적인 행동 3가지, 각 1~2문장"),
  reflection: z.string().describe("스스로에게 물어보면 좋을 질문 하나"),
  closing: z.string().describe("따뜻한 마무리 한 문장"),
  nextQuestions: z.array(z.string()).length(3).describe("이 사람이 이어서 물어볼 만한 질문 3개 (이 카드와 상황에 맞춘 짧은 질문)"),
});
export type TarotDeepT = z.infer<typeof TarotDeepOutput>;

/** 이어서 묻기: 질문 하나에 보충 카드 한 장 */
export const FOLLOWUP_LIMIT = 5;

export const TarotFollowupRequestSchema = z.object({
  question: z.string().trim().min(2).max(200),
  clientSafetyFlag: z.boolean().default(false),
});

export const TarotFollowupOutput = z.object({
  cardNote: z.string().describe("보충 카드 그림 속 상징 한두 가지와 이 질문에서의 뜻 1~2문장"),
  answer: z.string().describe("질문에 대한 답 4~6문장. 앞의 카드들과 보충 카드를 엮어서"),
  nextQuestions: z.array(z.string()).max(2).describe("이어서 물어볼 만한 짧은 질문 2개. 마지막 답이면 빈 배열"),
  closing: z.string().nullable().describe("마지막 답일 때만: 오늘 리딩을 따뜻하게 마무리하는 2~3문장. 아니면 null"),
});
export type TarotFollowupOut = z.infer<typeof TarotFollowupOutput>;
export interface TarotFollowup extends TarotFollowupOut { question: string; card: DrawnCard }
/** 저장 형태: 깊은 풀이 + 이어서 묻기 기록(같은 칸에 함께 둔다) */
export type StoredTarotDeep = (TarotDeepT | TarotDeepV1) & { followups?: TarotFollowup[] };
export const isDeepV2 = (d: StoredTarotDeep): d is TarotDeepT => "cards" in d;

/** 첫 풀이 (무료, 작은 모델): 세 장의 이야기 + 엎어 둔 카드로 이어지는 문장(결제 전에는 앞부분만) */
export const TarotPreviewOutput = z.object({
  story: z.string().describe("펼친 세 장을 하나의 이야기로 읽은 3~4문장. 질문에 대한 첫 방향까지"),
  hook: z.string().describe("엎어 둔 '그 사람의 마음' 카드가 이 이야기에 무엇을 더하는지 말하는 2문장. 카드 이름·방향은 쓰지 않는다"),
});
export type TarotPreviewT = z.infer<typeof TarotPreviewOutput>;
