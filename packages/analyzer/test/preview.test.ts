import { describe, expect, it } from "vitest";
import {
  anonymize, extractKeySegments, parseKakaoExport, previewParticipants, toSegmentPayload,
} from "../src/index";
import { fixture } from "./helpers";

const chat = parseKakaoExport(fixture("ios_sample.txt"));

describe("previewParticipants", () => {
  const pv = previewParticipants(chat);

  it("참여자마다 메시지 수와 예시 3개", () => {
    expect(pv.map((p) => p.name)).toEqual(["김민지", "규민"]);
    expect(pv[0].messageCount + pv[1].messageCount).toBe(chat.messages.length);
    for (const p of pv) expect(p.samples).toHaveLength(3);
  });

  it("예시는 그 사람이 보낸 메시지에서 고르고, 결정적이다", () => {
    expect(previewParticipants(chat)).toEqual(pv);
    const texts = new Set(chat.messages.filter((m) => m.sender === "규민").map((m) => m.text));
    for (const s of pv[1].samples) expect(texts.has(s) || s.includes("[")).toBe(true);
  });

  it("예시에서 개인정보를 가림", () => {
    const all = pv.flatMap((p) => p.samples).join(" ");
    expect(all).not.toContain("010-1234-5678");
  });

  it("메시지가 적어도 동작", () => {
    const tiny = parseKakaoExport("2024. 1. 1. 오후 1:00, 가 : 안녕\n2024. 1. 1. 오후 1:01, 나 : 사진");
    const p = previewParticipants(tiny);
    expect(p[0].samples).toEqual(["안녕"]);
    expect(p[1].samples).toEqual([]);
  });
});

describe("toSegmentPayload", () => {
  it("KST ISO 문자열과 나/상대로 직렬화", () => {
    const anon = anonymize(chat, "규민");
    const payload = toSegmentPayload(extractKeySegments(anon));
    const first = payload.at(-1)!.messages[0];
    expect(first.ts).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:00\+09:00$/);
    expect(["나", "상대"]).toContain(first.sender);
    expect(JSON.stringify(payload)).not.toContain("규민");
  });

  it("익명화 안 된 메시지는 거부", () => {
    expect(() => toSegmentPayload(extractKeySegments(chat.messages))).toThrow(/익명화/);
  });
});
