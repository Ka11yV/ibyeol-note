/** 재회 주파수: 사연 → 곡 설정. 서버와 화면이 함께 쓴다 */
import { z } from "zod";

export const StoryInput = z.object({ story: z.string().trim().min(10).max(800) }).strict();

export const StoryOutput = z.object({
  mood: z.enum(["longing", "calm", "sleep"]).describe("longing = 보고 싶음·그리움이 큼, calm = 연락하고 싶어 불안함·초조함, sleep = 곱씹느라 잠이 안 옴·지침"),
  title: z.string().describe("이 사연의 밤에 붙이는 곡 제목, 8~20자 (예: '잘 지내라는 말이 맴도는 밤')"),
  lines: z.array(z.string()).length(3).describe("듣는 동안 화면에 천천히 바뀌며 뜨는 문장 3개, 각 15~40자, 사연에 맞춘 해요체"),
});
export type StoryOutputT = z.infer<typeof StoryOutput>;

/** 사연에서 곡 번호를 정한다 (같은 사연 → 같은 곡) */
export function storySeed(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) { h ^= text.charCodeAt(i); h = Math.imul(h, 16777619); }
  return (h >>> 0) % 100000 + 1;
}
