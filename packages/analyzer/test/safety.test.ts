import { describe, expect, it } from "vitest";
import { containsSelfHarm, detectSelfHarm } from "../src/index";

describe("자해 표현 감지", () => {
  it.each(["진짜 죽고 싶다", "그냥 사라지고싶어", "살기 싫어", "자해했어", "다 끝내고 싶어", "유서 썼어"])(
    "감지: %s", (t) => expect(containsSelfHarm(t)).toBe(true),
  );
  it.each(["배고파 죽겠다", "오늘 너무 웃겨", "회의 끝내고 연락할게", "보고 싶어"])(
    "일상 표현은 통과: %s", (t) => expect(containsSelfHarm(t)).toBe(false),
  );
  it("목록 중 하나라도 있으면 true", () => {
    expect(detectSelfHarm(["안녕", "살고 싶지 않아"])).toBe(true);
    expect(detectSelfHarm([])).toBe(false);
  });
});
