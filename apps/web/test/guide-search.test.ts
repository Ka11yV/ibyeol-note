import { describe, expect, it } from "vitest";
import { GUIDE_POSTS, searchGuide } from "../src/lib/guide";

const slugs = (q: string, t: string | null = null) => searchGuide(q, t).map((p) => p.slug);

describe("심리 노트 검색", () => {
  it("빈 검색어면 전체", () => expect(searchGuide("")).toHaveLength(GUIDE_POSTS.length));
  it("사람들이 쓰는 말로 찾는다", () => {
    expect(slugs("차단")).toContain("blocked");
    expect(slugs("읽씹")).toContain("kakao-reply-signals");
    expect(slugs("프사")).toContain("sns-signals");
  });
  it("띄어쓰기가 달라도 찾는다", () => {
    expect(slugs("전 남친 연락")).toContain("ex-reached-out");
    expect(slugs("환승 이별")).toContain("rebound");
  });
  it("주제로 거른다", () => {
    expect(searchGuide("", "애착").every((p) => p.topic === "애착")).toBe(true);
    expect(slugs("회피형", "재회")).toEqual([]);
  });
  it("글마다 실제 페이지가 있다", async () => {
    const { existsSync } = await import("node:fs");
    for (const p of GUIDE_POSTS) expect(existsSync(`${__dirname}/../src/app/guide/${p.slug}/page.tsx`), p.slug).toBe(true);
  });
});
