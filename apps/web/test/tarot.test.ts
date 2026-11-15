import { describe, expect, it, vi } from "vitest";
import { MAJOR_CARDS } from "../src/lib/tarot/cards";
import { freeMeaning, TarotCreateSchema, type TarotDeepT } from "../src/lib/tarot/spread";
import { findTarotIssues, generateTarotDeep } from "../src/lib/tarot/deep";
import { buildTarotInput } from "../src/prompts/tarot";
import { drawCards } from "../src/lib/server/tarot";
import { decideGrobleEvent } from "../src/lib/payments/groble";
import type { CallModel } from "../src/lib/analysis/generate";

vi.mock("server-only", () => ({}));

const deep = (over: Partial<TarotDeepT> = {}): TarotDeepT => ({
  headline: "상처 뒤에 희망이 보이는 흐름이에요.",
  positions: [
    { position: "지나온 흐름", text: "탑은 갑작스러운 무너짐을 말해요." },
    { position: "지금", text: "은둔자는 혼자만의 시간을 말해요." },
    { position: "앞으로", text: "별은 회복과 희망을 말해요." },
  ],
  answer: "카드는 서두르지 않을 때 다시 이어질 흐름이 있다고 말해요.",
  advice: "지금은 두 사람이 어디서 엇갈렸는지 돌아보는 시간을 가져 보세요.",
  closing: "오늘의 마음도 충분히 괜찮아요.",
  ...over,
});
const ok = (o: unknown) => ({ ok: true as const, text: JSON.stringify(o) });

describe("타로", () => {
  it("카드 22장 모두 뜻이 있다", () => {
    expect(MAJOR_CARDS).toHaveLength(22);
    for (const c of MAJOR_CARDS) for (const r of [c.upright, c.reversed]) expect(r.general && r.love && r.reunion).toBeTruthy();
  });

  it("뽑은 3장은 겹치지 않는다", () => {
    for (let k = 0; k < 200; k++) {
      const d = drawCards();
      expect(new Set(d.map((c) => c.n)).size).toBe(3);
    }
  });

  it("무료 뜻: 재회 질문은 재회 해석, 차단 상황이면 재회 해석 대신 연애 해석", () => {
    const c = { n: 17, reversed: false };
    expect(freeMeaning(c, "reunion", "broke_up")).toBe(MAJOR_CARDS[17].upright.reunion);
    expect(freeMeaning(c, "reunion", "blocked")).toBe(MAJOR_CARDS[17].upright.love);
    expect(freeMeaning(c, "for_me", "broke_up")).toBe(MAJOR_CARDS[17].upright.general);
  });

  it("직접 묻기는 질문이 있어야 한다", () => {
    expect(TarotCreateSchema.safeParse({ kind: "custom", situation: "broke_up" }).success).toBe(false);
    expect(TarotCreateSchema.safeParse({ kind: "custom", situation: "broke_up", question: "그 사람 마음은?" }).success).toBe(true);
  });

  it("확률·날짜·장담을 잡는다", () => {
    expect(findTarotIssues(deep({ answer: "70% 확률로 다시 만나요." }), "broke_up")).toContain("prediction");
    expect(findTarotIssues(deep({ answer: "3주 안에 연락이 올 거예요." }), "broke_up")).toContain("prediction");
    expect(findTarotIssues(deep({ answer: "반드시 돌아올 거예요." }), "broke_up")).toContain("prediction");
    expect(findTarotIssues(deep(), "broke_up")).toEqual([]);
  });

  it("차단 상황에서 연락하라는 말은 다시 쓰게 한다", async () => {
    expect(findTarotIssues(deep({ advice: "먼저 연락해 보세요." }), "blocked")).toContain("approach_when_blocked");
    const call = vi.fn<CallModel>().mockResolvedValueOnce(ok(deep({ advice: "먼저 연락해 보세요." }))).mockResolvedValueOnce(ok(deep()));
    const r = await generateTarotDeep({ kind: "reunion", situation: "blocked", question: null, cards: [{ n: 16, reversed: false }, { n: 9, reversed: true }, { n: 17, reversed: false }] }, call);
    expect(r.meta.attempts).toBe(2);
  });

  it("프롬프트에 카드 세 장과 자리, 상황이 들어간다", () => {
    const input = buildTarotInput({ kind: "reunion", situation: "blocked", question: null, cards: [{ n: 0, reversed: false }, { n: 6, reversed: true }, { n: 21, reversed: false }] });
    expect(input).toContain("지나온 흐름: 바보");
    expect(input).toContain("지금: 연인(The Lovers) 역방향");
    expect(input).toContain("차단당했어요");
  });

  it("웹훅은 리포트와 타로 상품을 모두 받는다", () => {
    const ev = (content: string) => ({
      type: "payment.completed",
      data: { object: { merchantUid: "m1", sellerReference: "11111111-2222-4333-8444-555555555555", content: { id: content }, options: [{ quantity: 1 }], pricing: { currency: "KRW", finalAmount: 2900 } } },
    });
    expect(decideGrobleEvent(ev("TAROT"), ["REPORT", "TAROT"]).action).toBe("mark_paid");
    expect(decideGrobleEvent(ev("OTHER"), ["REPORT", "TAROT"]).action).toBe("ignore");
  });
});

describe("차단 상황 검사의 오탐", () => {
  it("'연락을 시도하기보다'는 접근 권유가 아니다", () => {
    expect(findTarotIssues(deep({ advice: "지금은 연락을 시도하기보다, 내 마음을 적어 보세요." }), "blocked")).toEqual([]);
    expect(findTarotIssues(deep({ advice: "연락하지 마세요." }), "blocked")).toEqual([]);
  });
});
