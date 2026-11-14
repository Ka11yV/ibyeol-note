import { describe, expect, it } from "vitest";
import { assessParseQuality, parseKakaoExport } from "../src/index";
import { fixture } from "./helpers";

const msgs = (n: number) =>
  Array.from({ length: n }, (_, i) => `2024. 2. 1. 오후 1:${String(i % 60).padStart(2, "0")}, ${i % 2 ? "가" : "나"} : m${i}`);

describe("assessParseQuality", () => {
  it("정상 파일은 경고 없음", () => {
    const q = assessParseQuality(parseKakaoExport(fixture("ios_sample.txt")));
    expect(q).toEqual({ unparsedRatio: 0, warning: false });
  });

  it("5% 정확히는 경고 없음, 넘으면 경고", () => {
    // 첫 메시지 전에 둔 쓰레기 줄만 unparsed가 된다
    const at5 = parseKakaoExport(["x", ...msgs(19)].join("\n"));      // 1/20 = 5%
    expect(assessParseQuality(at5).warning).toBe(false);
    const over = parseKakaoExport(["x", "y", ...msgs(18)].join("\n")); // 2/20 = 10%
    expect(assessParseQuality(over)).toEqual({ unparsedRatio: 0.1, warning: true });
  });

  it("빈 파일은 0으로 나누지 않음", () => {
    expect(assessParseQuality(parseKakaoExport(""))).toEqual({ unparsedRatio: 0, warning: false });
  });

  it("다른 앱 형식(PC 내보내기)은 경고", () => {
    const pc = "[가] [오후 1:00] 안녕\n[나] [오후 1:01] 응";
    expect(assessParseQuality(parseKakaoExport(pc)).warning).toBe(true);
  });
});
