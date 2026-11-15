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

/** 세 자리: 지나온 흐름 · 지금 · 앞으로 */
export const POSITIONS = ["지나온 흐름", "지금", "앞으로"] as const;

export interface DrawnCard { n: number; reversed: boolean }

export const DrawnCardsSchema = z.array(z.object({ n: z.number().int().min(0).max(21), reversed: z.boolean() })).length(3);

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

/** 깊은 풀이 (AI) */
export const TarotDeepOutput = z.object({
  headline: z.string().describe("세 장이 함께 말하는 흐름을 한 문장으로"),
  positions: z.array(z.object({
    position: z.enum(POSITIONS),
    text: z.string().describe("이 자리의 카드가 이 질문에 대해 말하는 것 2~3문장"),
  })).length(3),
  answer: z.string().describe("질문에 대한 카드의 답 3~4문장. 확률·날짜·장담 없이 흐름의 언어로"),
  advice: z.string().describe("지금 해 볼 수 있는 것 2~3문장"),
  closing: z.string().describe("따뜻한 마무리 한 문장"),
});
export type TarotDeepT = z.infer<typeof TarotDeepOutput>;
