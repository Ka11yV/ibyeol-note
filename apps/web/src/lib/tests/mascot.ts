/**
 * 이별노트 마스코트(분홍 하트). 표정·포즈 그림은 public/mascot/<pose>.webp.
 * 테스트 결과마다 맞는 표정을 붙인다 (결과 화면·공유 카드·링크 미리보기에 같이 쓴다).
 */
export type Pose = "hero" | "basic" | "happy" | "surprised" | "sad" | "cheer" | "hug" | "rest" | "giggle" | "back";

export const MASCOT_ALT: Record<Pose, string> = {
  hero: "하트를 안은 이별노트 캐릭터", basic: "이별노트 캐릭터", happy: "웃는 이별노트 캐릭터", surprised: "놀란 이별노트 캐릭터",
  sad: "눈물 맺힌 이별노트 캐릭터", cheer: "힘내라고 하는 이별노트 캐릭터", hug: "하트를 안아 주는 이별노트 캐릭터",
  rest: "엎드린 이별노트 캐릭터", giggle: "웃으며 엎드린 이별노트 캐릭터", back: "등을 돌린 이별노트 캐릭터",
};

const BY_RESULT: Record<string, Record<string, Pose>> = {
  "did-they-love-me": { clear: "happy", quiet: "hug", swing: "surprised", distant: "sad" },
  "my-attachment": { secure: "happy", anxious: "sad", avoidant: "back", fearful: "surprised" },
  "relationship-red-flags": { calm: "happy", crit: "surprised", cont: "sad", def: "rest", stone: "back" },
};

export const resultPose = (slug: string, key: string): Pose => BY_RESULT[slug]?.[key] ?? "basic";
export const mascotSrc = (p: Pose) => `/mascot/${p}.webp`;

/** 테스트 목록 표지: 글씨 없이 바탕색 + 큰 캐릭터 (테스트마다 다른 색·포즈) */
export const COVER: Record<string, { pose: Pose; bg: string; dots: string }> = {
  "did-they-love-me": { pose: "hero", bg: "oklch(0.955 0.028 55)", dots: "oklch(0.86 0.07 20)" },
  "my-attachment": { pose: "giggle", bg: "oklch(0.95 0.022 240)", dots: "oklch(0.86 0.05 250)" },
  "relationship-red-flags": { pose: "surprised", bg: "oklch(0.965 0.035 95)", dots: "oklch(0.86 0.08 80)" },
};
