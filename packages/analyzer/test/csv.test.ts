import { describe, expect, it } from "vitest";
import { strToU8, zipSync } from "fflate";
import {
  anonymize, assertOneOnOne, assessParseQuality, computeStats, looksLikeKakaoCsv, parseCsvRows,
  parseKakaoExport, readExportFile, toKstIso,
} from "../src/index";
import { fixture } from "./helpers";

describe("parseCsvRows (RFC 4180)", () => {
  it("따옴표 안 쉼표·줄바꿈·이스케이프", () => {
    expect(parseCsvRows('a,b,c\n1,"x, y","say ""hi""\nbye"\n')).toEqual([
      ["a", "b", "c"], ["1", "x, y", 'say "hi"\nbye'],
    ]);
  });
  it("CRLF와 마지막 줄바꿈 없음", () => {
    expect(parseCsvRows("a,b\r\n1,2")).toEqual([["a", "b"], ["1", "2"]]);
  });
});

describe("PC/Mac 카톡 CSV", () => {
  const raw = fixture("pc_sample.csv");
  const chat = parseKakaoExport(raw);
  const byText = (p: string) => chat.messages.find((m) => m.text.startsWith(p))!;

  it("형식 자동 감지 (BOM 포함)", () => {
    expect(looksLikeKakaoCsv(raw)).toBe(true);
    expect(looksLikeKakaoCsv(fixture("ios_sample.txt"))).toBe(false);
  });

  it("메시지·참여자", () => {
    expect(chat.participants).toEqual(["하늘", "바다"]);
    expect(chat.messages).toHaveLength(9);
    expect(chat.unparsedLines).toBe(0);
    expect(() => assertOneOnOne(chat)).not.toThrow();
  });

  it("초까지 있는 날짜를 KST로", () => {
    expect(toKstIso(chat.messages[0].ts)).toBe("2026-09-21T13:38:00+09:00");
    expect(toKstIso(byText("이모티콘").ts)).toBe("2026-09-22T00:10:00+09:00");
  });

  it("따옴표 속 쉼표, 여러 줄, 이스케이프된 따옴표", () => {
    expect(byText("그냥 있어").text).toBe("그냥 있어, 너는?");
    expect(byText("첫 줄").text).toBe("첫 줄\n둘째 줄\n\n넷째 줄");
    expect(byText("그가").text).toBe('그가 "괜찮아"라고 했어');
  });

  it("메시지 종류", () => {
    expect(byText("사진").kind).toBe("photo");
    expect(byText("이모티콘").kind).toBe("emoticon");
    expect(byText("파일:").kind).toBe("file");
  });

  it("이름 빈 줄은 메시지가 아님 (1:1 판정에 안 섞임)", () => {
    expect(chat.messages.some((m) => m.sender === "")).toBe(false);
  });

  it("품질 경고 없음", () => {
    expect(assessParseQuality(chat).warning).toBe(false);
  });

  it("마스킹·통계까지 그대로 동작", () => {
    const anon = anonymize(chat, "하늘");
    expect(anon.some((m) => m.text.includes("[전화번호]"))).toBe(true);
    const stats = computeStats({ ...chat, messages: anon, participants: ["나", "상대"] });
    expect(stats.people["나"].messages + stats.people["상대"].messages).toBe(9);
    expect(stats.people["나"].lateNightRate).toBeGreaterThan(0);   // 00:10, 00:12 KST
  });

  it("날짜가 깨진 줄은 unparsed로 셈", () => {
    const bad = parseKakaoExport("Date,User,Message\n어제,하늘,안녕\n2026-09-21 10:00:00,바다,응");
    expect(bad.messages).toHaveLength(1);
    expect(bad.unparsedLines).toBe(1);
  });

  it(".csv 파일과 zip 안의 .csv를 읽음", () => {
    // TextDecoder가 BOM을 떼므로 BOM 없는 원문과 비교 (파서는 BOM 유무와 무관하게 동작)
    const noBom = raw.replace(/^\uFEFF/, "");
    expect(readExportFile(strToU8(raw), "KakaoTalk_Chat_x.csv")).toBe(noBom);
    expect(readExportFile(zipSync({ "chat.csv": strToU8(raw) }), "a.zip")).toBe(noBom);
    expect(parseKakaoExport(noBom).messages).toHaveLength(9);
  });
});
