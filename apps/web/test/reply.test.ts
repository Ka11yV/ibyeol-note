import { describe, expect, it, vi } from "vitest";
import sample from "../src/content/sample-report.json";
import { buildReplyInput } from "../src/prompts/reply";
import { findReplyIssues, generateReply } from "../src/lib/analysis/reply";
import type { CallModel } from "../src/lib/analysis/generate";
import type { ReplyHelpOutputT, ReplyHelpRequest, ReportT } from "../src/lib/analysis/schema";
import { computeAllowance } from "../src/lib/server/reply";

vi.mock("server-only", () => ({}));

const report = sample.report as unknown as ReportT;
const req: ReplyHelpRequest = { partnerMessage: "잘 지내? 갑자기 생각나서", situation: "after_silence", clientSafetyFlag: false };

const out = (over: Partial<ReplyHelpOutputT> = {}): ReplyHelpOutputT => ({
  reading: "오랜만에 먼저 안부를 물은 건 마음이 조금 정리됐다는 뜻일 수 있어요.",
  stance: "reply_lightly",
  stanceReason: "상대는 회피 경향이 있어 부담 없는 답이 편할 수 있어요.",
  timing: "오늘 낮에 답해도 괜찮아요.",
  drafts: [{ tone: "가볍게", text: "응 잘 지내, 너는?", why: "답을 요구하지 않아 부담이 없어요." }],
  avoid: ["왜 이제 연락해?"],
  afterReply: "답이 없으면 더 보내지 않고 기다려요.",
  draftFeedback: null,
  ...over,
});
const ok = (o: unknown) => ({ ok: true as const, text: JSON.stringify(o) });

describe("답장 도우미", () => {
  it("리포트의 애착 성향·고리·근거 대화와 받은 메시지를 모델에 넘긴다", () => {
    const input = buildReplyInput(report, null, req);
    expect(input).toContain("상대:");
    expect(input).toContain("반복된 고리:");
    expect(input).toContain("근거 대화");
    expect(input).toContain("<new_message>\n잘 지내? 갑자기 생각나서");
  });

  it("정상 응답은 한 번에 통과", async () => {
    const call = vi.fn<CallModel>(async () => ok(out()));
    const r = await generateReply(report, null, req, call);
    expect(r.output.stance).toBe("reply_lightly");
    expect(r.meta.attempts).toBe(1);
  });

  it("금지 조언이 있으면 다시 쓰게 한다", async () => {
    const bad = out({ afterReply: "답이 올 때까지 계속 연락해 보세요." });
    const call = vi.fn<CallModel>().mockResolvedValueOnce(ok(bad)).mockResolvedValueOnce(ok(out()));
    const r = await generateReply(report, null, req, call);
    expect(r.meta.attempts).toBe(2);
    expect(r.meta.failures.some((f) => f.includes("반복 연락"))).toBe(true);
  });

  it("위험·거절 상황에는 답장 초안을 주지 않는다", () => {
    expect(findReplyIssues(out({ stance: "safety_first" }))).toContain("drafts_in_safety");
    expect(findReplyIssues(out({ stance: "safety_first", drafts: [] }))).toEqual([]);
    const two = [out().drafts[0], { tone: "b", text: "그래 알겠어", why: "c" }];
    expect(findReplyIssues(out({ stance: "respect_boundary", drafts: two }))).toContain("drafts_in_boundary");
  });

  it("받은 메시지에 위기 표현이 있으면 안내를 띄운다", async () => {
    const call = vi.fn<CallModel>(async () => ok(out()));
    const r = await generateReply(report, null, { ...req, partnerMessage: "요즘 죽고 싶다는 생각만 들어" }, call);
    expect(r.safetyFlag).toBe(true);
  });

  it("횟수와 기한: 결제 후 30일, 3번", () => {
    const paid = "2026-11-01T00:00:00.000Z";
    const now = Date.parse("2026-11-10T00:00:00.000Z");
    expect(computeAllowance(paid, 0, now)).toMatchObject({ remaining: 3, open: true });
    expect(computeAllowance(paid, 3, now)).toMatchObject({ remaining: 0, open: false });
    expect(computeAllowance(paid, 1, Date.parse("2026-12-02T00:00:00.000Z")).open).toBe(false);
  });
});
