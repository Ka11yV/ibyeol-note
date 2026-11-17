import { describe, expect, it } from "vitest";
import { lineShape, parseKakaoExport } from "../src";

describe("파싱 진단 (내용 없이 형식 모양만)", () => {
  it("줄 모양: 숫자·한글·영문을 기호로 바꾸고 이름·내용 앞에서 자른다", () => {
    expect(lineShape("2024. 7. 17. 오후 3:24, 김철수 : 안녕 뭐해")).toBe("9999. 9. 99. 가가 9:99,");
    expect(lineShape("Jul 17, 2024 at 3:24 PM, Kim : hello")).toBe("Aaa 99, 9999 aa 9:99 AA,");
  });

  it("중간에 다른 날짜 형식이 나오면 '읽지 못한 날짜 줄'로 세고 모양을 남긴다", () => {
    const raw = [
      "A 님과 카카오톡 대화", "",
      "2024. 7. 16. 오후 3:24, A : hi", "2024. 7. 16. 오후 3:25, B : yo",
      "Jul 17, 2024 at 3:24 PM, A : hey", "Jul 17, 2024 at 3:25 PM, B : hey",
    ].join("\n");
    const c = parseKakaoExport(raw);
    expect(c.messages).toHaveLength(2);
    expect(c.oddLines).toBe(2);
    expect(c.oddLineShape).toBe("Aaa 99, 9999 aa 9:99 AA,");
  });

  it("정상 파일은 읽지 못한 날짜 줄이 없다", () => {
    const c = parseKakaoExport("A 님과 카카오톡 대화\n\n2024. 7. 16. 오후 3:24, A : 2024년 얘기\n이어지는 줄\n2024. 7. 16. 오후 3:25, B : yo\n");
    expect(c.oddLines).toBe(0);
    expect(c.oddLineShape).toBeNull();
  });
});
