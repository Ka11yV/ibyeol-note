/**
 * 타로 3장 뽑기 — 질문 종류, 상황, 자리 이름, 무료로 보여 줄 카드 뜻 고르기.
 * 브라우저와 서버가 함께 쓴다.
 */
import { z } from "zod";
import { MAJOR_CARDS, type Reading } from "./cards";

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

/** 무료 세 자리: 지나온 흐름 · 지금 · 앞으로 */
export const POSITIONS = ["지나온 흐름", "지금", "앞으로"] as const;
/** 결제하면 더 펼치는 두 자리 */
export const EXTRA_POSITIONS = ["그 사람의 마음", "우리 사이를 막는 것"] as const;
export const ALL_POSITIONS = [...POSITIONS, ...EXTRA_POSITIONS] as const;

export interface DrawnCard { n: number; reversed: boolean }

/** 예전 기록은 3장, 지금은 5장(앞 3장 무료, 뒤 2장은 결제 후) */
export const DrawnCardsSchema = z.array(z.object({ n: z.number().int().min(0).max(21), reversed: z.boolean() })).min(3).max(5);

/** 무료로 보여 줄 뜻: 질문 종류에 맞는 해석 (차단 상황의 재회 질문은 재회 해석 대신 연애 해석) */
export function freeMeaning(card: DrawnCard, kind: TarotKind, situation: TarotSituation): string {
  const c = MAJOR_CARDS[card.n];
  const r: Reading = card.reversed ? c.reversed : c.upright;
  if (kind === "for_me") return r.general;
  if (kind === "reunion" && situation !== "blocked") return r.reunion;
  return r.love;
}

export const TarotCreateSchema = z.object({
  kind: z.enum(TAROT_KINDS),
  situation: z.enum(TAROT_SITUATIONS),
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
  answer: z.string().describe("질문에 대한 카드의 답 4~6문장. 확률·날짜·장담 없이 흐름의 언어로"),
  advice: z.array(z.string()).length(3).describe("지금 해 볼 수 있는 구체적인 행동 3가지, 각 1~2문장"),
  reflection: z.string().describe("스스로에게 물어보면 좋을 질문 하나"),
  closing: z.string().describe("따뜻한 마무리 한 문장"),
});
export type TarotDeepT = z.infer<typeof TarotDeepOutput>;
export type StoredTarotDeep = TarotDeepT | TarotDeepV1;
export const isDeepV2 = (d: StoredTarotDeep): d is TarotDeepT => "cards" in d;
