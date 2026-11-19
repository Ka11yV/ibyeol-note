import { describe, expect, it, vi } from "vitest";
import { MAJOR_CARDS } from "../src/lib/tarot/cards";
import { freeMeaning, TarotCreateSchema, type TarotDeepT } from "../src/lib/tarot/spread";
import { findTarotIssues, generateTarotDeep } from "../src/lib/tarot/deep";
import { buildTarotInput } from "../src/prompts/tarot";
import { computeVerdict, statesVerdictFirst, verdictScore } from "../src/lib/tarot/verdict";
import { drawCards } from "../src/lib/server/tarot";
import { decideGrobleEvent } from "../src/lib/payments/groble";
import type { CallModel } from "../src/lib/analysis/generate";

vi.mock("server-only", () => ({}));

const deep = (over: Partial<TarotDeepT> = {}): TarotDeepT => ({
  headline: "상처 뒤에 희망이 보이는 흐름이에요.",
  overview: "무너진 자리에서 혼자의 시간을 지나 희망을 보는 흐름이에요.",
  cards: [
    { position: "나의 현재", symbol: "번개가 탑의 왕관을 떨어뜨려요.", reading: "탑은 갑작스러운 무너짐을 말해요." },
    { position: "상대의 현재", symbol: "은둔자는 등불 하나만 들고 있어요.", reading: "은둔자는 혼자만의 시간을 말해요." },
    { position: "재회를 방해하는 것", symbol: "별 아래 물을 붓는 사람이 있어요.", reading: "별은 회복과 희망을 말해요." },
  ],
  interplay: "무너짐 뒤의 고요가 희망으로 이어져요.",
  theirHeart: null,
  verdictWhy: "앞으로 자리의 별이 회복을 말하고, 지금 자리의 은둔자가 혼자의 시간을 말해서예요.",
  answer: "카드는 서두르지 않을 때 다시 이어질 흐름이 있다고 말해요.",
  advice: ["두 사람이 어디서 엇갈렸는지 적어 보세요.", "오늘은 일찍 잠자리에 드세요.", "믿는 친구에게 마음을 털어놓아 보세요."],
  reflection: "나는 그 사람을 그리워하는 걸까, 그때의 나를 그리워하는 걸까요?",
  closing: "오늘의 마음도 충분히 괜찮아요.",
  nextQuestions: ["그 사람은 후회하고 있을까요?", "제가 먼저 다가가도 될까요?", "제가 놓친 건 뭘까요?"],
  ...over,
});
const ok = (o: unknown) => ({ ok: true as const, text: JSON.stringify(o) });

describe("타로", () => {
  it("덱은 78장이고, 마이너 56장도 모두 뜻·판정 성향·그림이 있다", async () => {
    const { CARDS, DECK_SIZE } = await import("../src/lib/tarot/deck");
    const { leanOf } = await import("../src/lib/tarot/verdict");
    const { existsSync } = await import("node:fs");
    expect(DECK_SIZE).toBe(78);
    CARDS.forEach((c, i) => {
      expect(c.n).toBe(i);
      for (const r of [c.upright, c.reversed]) expect(r.general && r.love && r.reunion).toBeTruthy();
      for (const reversed of [false, true]) expect(["yes", "wait", "no"]).toContain(leanOf({ n: i, reversed }));
      const file = i < 22 ? `major-${String(i).padStart(2, "0")}` : `minor-${i}`;
      expect(existsSync(`${__dirname}/../public/tarot/${file}.webp`)).toBe(true);
    });
  });

  it("카드 22장 모두 뜻이 있다", () => {
    expect(MAJOR_CARDS).toHaveLength(22);
    for (const c of MAJOR_CARDS) for (const r of [c.upright, c.reversed]) expect(r.general && r.love && r.reunion).toBeTruthy();
  });

  it("뽑은 5장은 겹치지 않는다 (앞 3장 무료, 뒤 2장 결제 후)", () => {
    for (let k = 0; k < 200; k++) {
      const d = drawCards();
      expect(d).toHaveLength(5);
      expect(new Set(d.map((c) => c.n)).size).toBe(5);
    }
  });

  it("풀이의 카드 수가 뽑은 카드 수와 다르면 다시 쓰게 한다", async () => {
    const five = [{ n: 16, reversed: false }, { n: 9, reversed: true }, { n: 17, reversed: false }, { n: 6, reversed: false }, { n: 15, reversed: true }];
    const call = vi.fn<CallModel>().mockResolvedValueOnce(ok(deep())).mockResolvedValueOnce(ok(deep({
      cards: [...deep().cards, { position: "해결책", symbol: "s", reading: "r" }, { position: "우리의 미래", symbol: "s", reading: "r" }],
      theirHeart: "카드는 그 사람도 마음을 정리하는 중이라고 말해요.",
      // 새 자리 무게로 이 다섯 장은 '아직이에요' (나의 현재 탑 −0.5, 상대의 현재 은둔자 역 −1.5, 해결책 연인 +1, 미래 악마 역 0)
      answer: "카드의 답은 '아직이에요'. 서두르지 않으면 다시 이야기할 자리가 생겨요.",
    })));
    const r = await generateTarotDeep({ kind: "reunion", situation: "no_contact", question: null, cards: five }, call);
    expect(r.meta.failures).toContain("tarot:card_count");
    expect(r.output.cards).toHaveLength(5);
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
    expect(findTarotIssues(deep({ advice: ["먼저 연락해 보세요.", "b", "c"] }), "blocked")).toContain("approach_when_blocked");
    const call = vi.fn<CallModel>().mockResolvedValueOnce(ok(deep({ advice: ["먼저 연락해 보세요.", "b", "c"] }))).mockResolvedValueOnce(ok(deep()));
    const r = await generateTarotDeep({ kind: "reunion", situation: "blocked", question: null, cards: [{ n: 16, reversed: false }, { n: 9, reversed: true }, { n: 17, reversed: false }] }, call);
    expect(r.meta.attempts).toBe(2);
  });

  it("프롬프트에 카드 세 장과 자리, 상황이 들어간다", () => {
    const cards = [{ n: 0, reversed: false }, { n: 6, reversed: true }, { n: 21, reversed: false }];
    const input = buildTarotInput({ kind: "reunion", situation: "blocked", question: null, cards, verdict: computeVerdict(cards, "reunion", "blocked") });
    expect(input).toContain("나의 현재: 바보");
    expect(input).toContain("상대의 현재: 연인(The Lovers) 역방향");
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
    expect(findTarotIssues(deep({ advice: ["지금은 연락을 시도하기보다, 내 마음을 적어 보세요.", "b", "c"] }), "blocked")).toEqual([]);
    expect(findTarotIssues(deep({ advice: ["연락하지 마세요.", "b", "c"] }), "blocked")).toEqual([]);
  });
});

import { drawClarifier } from "../src/lib/server/tarot";
import { findFollowupIssues, generateTarotFollowup } from "../src/lib/tarot/deep";

describe("이어서 묻기", () => {
  const fu = (over = {}) => ({ cardNote: "달 아래 두 탑이 서 있어요.", answer: "카드는 아직 마음이 흐릿하다고 말해요.", nextQuestions: ["a?", "b?"], closing: null, ...over });
  it("보충 카드는 이미 펼친 카드와 겹치지 않는다", () => {
    const used = Array.from({ length: 78 }, (_, i) => i).filter((n) => n !== 40);
    for (let k = 0; k < 20; k++) expect(drawClarifier(used).n).toBe(40);
  });
  it("마지막 답에는 마무리가 있어야 한다", () => {
    expect(findFollowupIssues(fu(), "broke_up", true)).toContain("missing_closing");
    expect(findFollowupIssues(fu({ closing: "오늘은 여기까지예요." }), "broke_up", true)).toEqual([]);
    expect(findFollowupIssues(fu({ answer: "2주 안에 연락이 와요." }), "broke_up", false)).toContain("prediction");
  });
  it("마지막 답에서는 다음 질문을 보여 주지 않는다", async () => {
    const call = vi.fn<CallModel>(async () => ok(fu({ closing: "오늘은 여기까지예요." })));
    const r = await generateTarotFollowup({
      kind: "reunion", situation: "broke_up", cards: [{ n: 0, reversed: false }, { n: 1, reversed: false }, { n: 2, reversed: false }],
      readingSummary: "요약", previous: [], question: "그 사람은 후회할까요?", clarifier: { n: 18, reversed: false }, isLast: true,
      verdict: computeVerdict([{ n: 0, reversed: false }, { n: 1, reversed: false }, { n: 2, reversed: false }], "reunion", "broke_up"),
    }, call);
    expect(r.output.nextQuestions).toEqual([]);
    expect(r.output.closing).toBeTruthy();
  });
});

describe("첫 풀이 (무료)", () => {
  const hidden = [{ n: 6, reversed: false }, { n: 13, reversed: true }];   // 연인, 죽음(역)
  const pv = (hook: string) => ({ story: "무너진 자리에서 혼자의 시간을 지나 희망을 보는 흐름이에요.", hook });

  it("엎어 둔 카드의 이름이나 방향이 hook에 있으면 다시 쓰게 한다", async () => {
    const { findPreviewIssues } = await import("../src/lib/tarot/deep");
    expect(findPreviewIssues(pv(`그 사람의 마음 자리에는 ${MAJOR_CARDS[6].name} 카드가 있어요. 마음이 남아 있어요.`), "broke_up", hidden)).toContain("hidden_card_leak");
    expect(findPreviewIssues(pv("그 카드는 역방향으로 놓였어요. 마음이 닫혀 있어요."), "broke_up", hidden)).toContain("hidden_card_leak");
    expect(findPreviewIssues(pv("세 장의 이야기는 그 사람 쪽으로 이어져요. 카드는 그 사람이 아직 정리하지 못한 마음을 붙잡고 있다고 말해요."), "broke_up", hidden)).toEqual([]);
  });

  it("결제 전에는 hook의 둘째 문장 중간에서 끊는다", async () => {
    const { hookLead } = await import("../src/lib/tarot/deep");
    const hook = "세 장의 이야기는 그 사람 쪽으로 이어져요. 카드는 그 사람이 아직 정리하지 못한 마음을 조용히 붙잡고 있다고 말해요.";
    const lead = hookLead(hook);
    expect(lead.startsWith("세 장의 이야기는 그 사람 쪽으로 이어져요. 카드는")).toBe(true);
    expect(lead.length).toBeLessThan(hook.length - 15);
    expect(lead).not.toContain("말해요");
  });

  it("깊은 풀이 프롬프트에 첫 풀이가 이어진다", () => {
    const input = buildTarotInput({ kind: "reunion", situation: "broke_up", question: null,
      cards: [{ n: 0, reversed: false }, { n: 1, reversed: false }, { n: 2, reversed: false }, ...hidden],
      preview: pv("세 장의 이야기는 그 사람 쪽으로 이어져요. 카드는 아직 남은 마음이 있다고 말해요."),
      verdict: computeVerdict([{ n: 0, reversed: false }, { n: 1, reversed: false }, { n: 2, reversed: false }, ...hidden], "reunion", "broke_up") });
    expect(input).toContain("<first_reading>");
    expect(input).toContain("theirHeart");
  });
});

describe("카드의 답 (판정)", () => {
  const c = (n: number, reversed = false) => ({ n, reversed });
  it("카드로 정해진다: 같은 카드면 같은 답", () => {
    // 태양·별·연인 정방향 → 열려 있어요
    expect(computeVerdict([c(19), c(17), c(6), c(19 - 1), c(3)], "reunion", "broke_up").key).toBe("yes");
    // 탑·죽음·탑 성향 → 닫혀 있어요, 속도 없음
    const no = computeVerdict([c(16), c(13), c(16, true), c(15), c(16)], "reunion", "broke_up");
    expect(no.key).toBe("no");
    expect(no.tempo).toBeNull();
    // 매달린 사람·달 → 아직이에요
    expect(computeVerdict([c(12), c(18), c(2)], "reunion", "no_contact").label).toBe("아직이에요");
  });
  it("'앞으로' 카드로 속도: 전차는 빠르게, 별은 천천히, 역방향은 멈춤", () => {
    expect(computeVerdict([c(19), c(17), c(7)], "reunion", "broke_up").tempo?.key).toBe("fast");
    expect(computeVerdict([c(19), c(6), c(17)], "reunion", "broke_up").tempo?.key).toBe("slow");
    expect(computeVerdict([c(19), c(17), c(14, true)], "reunion", "broke_up").tempo?.key).toBe("stalled");
  });
  it("차단 상황은 카드와 상관없이 내 마음을 돌보는 쪽, 속도도 없음", () => {
    const v = computeVerdict([c(19), c(17), c(6)], "reunion", "blocked");
    expect(v.key).toBe("blocked");
    expect(v.tempo).toBeNull();
  });
  it("질문 종류마다 판정 말이 다르다", () => {
    const cards = [c(19), c(17), c(6)];
    expect(computeVerdict(cards, "their_heart", "broke_up").label).toBe("마음이 남아 있는 쪽이에요");
    expect(computeVerdict(cards, "custom", "broke_up").label).toBe("'예'에 가까워요");
  });
  it("판정이 한쪽으로 쏠리지 않는다 (무작위 5장 1만 번)", () => {
    let seed = 7;
    const rand = (max: number) => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed % max; };
    const n = { yes: 0, wait: 0, no: 0 } as Record<string, number>;
    for (let i = 0; i < 10000; i++) n[computeVerdict(drawCards(rand), "reunion", "broke_up").key]++;
    for (const k of ["yes", "wait", "no"]) expect(n[k]).toBeGreaterThan(1500);
    expect(verdictScore([c(19), c(17), c(6)])).toBe(2);   // 나의 현재 0.5 + 상대의 현재 1.5 + 방해하는 것(예 → 감점 없음)
  });
  it("풀이 첫 문장에 판정이 없으면 다시 쓰게 한다", () => {
    const v = computeVerdict([c(12), c(18), c(2)], "reunion", "broke_up");
    expect(statesVerdictFirst("카드의 답은 '아직'이에요. 조금 더 시간이 필요해요.", v, "reunion")).toBe(true);
    expect(statesVerdictFirst("마음이 많이 힘드셨죠. 카드는 아직이라고 말해요.", v, "reunion")).toBe(false);
    expect(findTarotIssues(deep({ answer: "마음이 많이 힘드셨죠. 흐름이 바뀔 수도 있어요." }), "broke_up", v, "reunion")).toContain("verdict_not_first");
    expect(findTarotIssues(deep({ answer: "카드의 답은 '아직'이에요. 흐름이 바뀔 수도 있고, 흐름이 열릴 수도 있는 흐름이에요." }), "broke_up", v, "reunion")).toContain("hedging");
  });
});

describe("카드 뽑기 전 짧은 상황", () => {
  it("정해진 보기만 받고, 고른 것만 프롬프트에 들어간다", async () => {
    const { TarotCreateSchema, contextLines } = await import("../src/lib/tarot/spread");
    expect(TarotCreateSchema.safeParse({ kind: "reunion", situation: "broke_up", context: { together: "1to3y", feeling: "regret" } }).success).toBe(true);
    expect(TarotCreateSchema.safeParse({ kind: "reunion", situation: "broke_up", context: { together: "10년" } }).success).toBe(false);
    expect(TarotCreateSchema.safeParse({ kind: "reunion", situation: "broke_up", context: { note: "자유 글" } }).success).toBe(false);
    expect(contextLines({ together: "1to3y", ender: "them" })).toBe("만난 기간: 1~3년\n끝을 먼저 말한 사람: 그 사람이");
    expect(contextLines({})).toBeNull();
    const cards = [{ n: 0, reversed: false }, { n: 6, reversed: true }, { n: 21, reversed: false }];
    const withCtx = buildTarotInput({ kind: "reunion", situation: "broke_up", question: null, cards, verdict: computeVerdict(cards, "reunion", "broke_up"), context: { feeling: "regret" } });
    expect(withCtx).toContain("<about_me>\n지금 가장 힘든 마음: 후회");
    expect(buildTarotInput({ kind: "reunion", situation: "broke_up", question: null, cards, verdict: computeVerdict(cards, "reunion", "broke_up") })).not.toContain("<about_me>");
  });
});
