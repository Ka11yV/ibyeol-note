import { describe, expect, it } from "vitest";
import { anonymize, maskText, parseKakaoExport } from "../src/index";
import { fixture } from "./helpers";

describe("maskText", () => {
  it.each([
    ["번호 010-1234-5678 이야", "번호 [전화번호] 이야"],
    ["01012345678", "[전화번호]"],
    ["메일 a.b+c@mail.co.kr 로", "메일 [이메일] 로"],
    ["900101-1234567", "[주민번호]"],
    ["국민 123-45-678901 로 보내", "국민 [계좌/번호] 로 보내"],
    ["https://instagram.com/someone 봐", "[링크] 봐"],
    ["여기로 와 서울 마포구 월드컵로 12", "여기로 와 [주소]"],
  ])("%s", (input, expected) => {
    expect(maskText(input)).toBe(expected);
  });

  it("날짜는 계좌번호로 가리지 않음", () => {
    expect(maskText("2024-01-15에 보자")).toBe("2024-01-15에 보자");
  });

  it("참여자 실명과 성을 뺀 이름을 가림", () => {
    expect(maskText("김민지야 민지야 규민아", ["김민지", "규민"])).toBe("[이름]야 [이름]야 [이름]아");
  });

  it("한 글자 이름은 오탐이 커서 가리지 않음", () => {
    expect(maskText("가나다", ["가"])).toBe("가나다");
  });
});

describe("anonymize", () => {
  const chat = parseKakaoExport(fixture("ios_sample.txt"));

  it("화자를 나/상대로 바꾸고 본문 개인정보를 가림", () => {
    const out = anonymize(chat, "규민");
    expect(new Set(out.map((m) => m.sender))).toEqual(new Set(["나", "상대"]));
    expect(out[0].sender).toBe("상대");
    expect(out[1].sender).toBe("나");
    const all = out.map((m) => m.text).join("\n");
    for (const leak of ["김민지", "민지", "규민", "010-1234-5678", "월드컵로"]) {
      expect(all).not.toContain(leak);
    }
  });

  it("원본 chat은 바꾸지 않음", () => {
    anonymize(chat, "규민");
    expect(chat.messages[0].sender).toBe("김민지");
    expect(chat.messages.some((m) => m.text.includes("010-1234-5678"))).toBe(true);
  });

  it("없는 참여자를 고르면 에러", () => {
    expect(() => anonymize(chat, "철수")).toThrow(/철수/);
  });
});
