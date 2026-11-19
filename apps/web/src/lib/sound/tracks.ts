/**
 * 재회 주파수 곡 목록: 저작권 걱정 없는 실제 피아노 연주 (CC BY 4.0 · CC0 · 퍼블릭 도메인).
 * 파일은 public/sound/tracks (128kbps AAC로 바꿈). 라이선스는 곡 페이지에서 확인 (2026-11-19).
 * CC BY 곡은 재생 화면에 출처를 반드시 보여 준다. 주파수·빗소리를 얹는 것은 변형이므로 그 사실도 밝힌다.
 */
export type Mood = "longing" | "calm" | "sleep";
export const MOOD_LABEL: Record<Mood, string> = { longing: "그리움", calm: "불안한 밤", sleep: "잠 못 드는 밤" };

export interface Track { id: string; mood: Mood; title: string; artist: string; credit: string; license: string; licenseUrl: string }

const KM = (id: string, mood: Mood, title: string): Track => ({
  id, mood, title, artist: "Kevin MacLeod",
  credit: `"${title}" Kevin MacLeod (incompetech.com) · Licensed under Creative Commons: By Attribution 4.0`,
  license: "CC BY 4.0", licenseUrl: "http://creativecommons.org/licenses/by/4.0/",
});

export const TRACKS: Track[] = [
  KM("km-gymnopedie-1", "longing", "Gymnopedie No 1"),
  { id: "chopin-nocturne-e-minor", mood: "longing", title: "Chopin, Nocturne in E minor Op. posth. 72 No. 1", artist: "Luke Faulkner", credit: "Chopin, Nocturne in E minor · Luke Faulkner / Musopen (CC0)", license: "CC0", licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0/" },
  { id: "chopin-nocturne-c-minor", mood: "longing", title: "Chopin, Nocturne in C minor (Posthumous)", artist: "Diana Hughes", credit: "Chopin, Nocturne in C minor · Diana Hughes / Musopen (CC0)", license: "CC0", licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0/" },
  KM("km-promises-to-keep", "longing", "Promises to Keep"),
  { id: "satie-gymnopedie-1-alciatore", mood: "longing", title: "Satie, Gymnopédie No. 1", artist: "Robin Alciatore", credit: "Satie, Gymnopédie No. 1 · Robin Alciatore / Musopen (Public domain)", license: "Public domain", licenseUrl: "https://commons.wikimedia.org/wiki/File:Erik_Satie_-_gymnopedies_-_la_1_ere._lent_et_douloureux.ogg" },
  KM("km-avec-soin", "calm", "Avec Soin"),
  KM("km-facile", "calm", "Facile"),
  KM("km-reminiscing", "calm", "Reminiscing"),
  KM("km-meditation-impromptu-02", "calm", "Meditation Impromptu 02"),
  KM("km-reawakening", "calm", "Reawakening"),
  KM("km-fresh-air", "sleep", "Fresh Air"),
  KM("km-pensif", "sleep", "Pensif"),
  KM("km-touching-moments-two-higher", "sleep", "Touching Moments Two - Higher"),
  KM("km-blue-feather", "sleep", "Blue Feather"),
  KM("km-immersed", "sleep", "Immersed"),
];

export const trackSrc = (t: Track) => `/sound/tracks/${t.id}.m4a`;
export const tracksFor = (m: Mood) => TRACKS.filter((t) => t.mood === m);

/** 사연 → 곡 셋: 그 마음의 곡 둘 + 결이 조금 다른 마음의 곡 하나 (같은 사연이면 같은 곡) */
const NEIGHBOR: Record<Mood, Mood> = { longing: "sleep", calm: "longing", sleep: "calm" };
export function pickTracks(mood: Mood, seed: number): { track: Track; label: string }[] {
  const a = tracksFor(mood), b = tracksFor(NEIGHBOR[mood]);
  const i = seed % a.length, j = (i + 1 + (seed % (a.length - 1))) % a.length;
  return [
    { track: a[i], label: "사연에 가장 가까운 곡" },
    { track: a[j === i ? (i + 1) % a.length : j], label: "같은 마음, 다른 곡" },
    { track: b[seed % b.length], label: `결이 조금 다른 곡 · ${MOOD_LABEL[NEIGHBOR[mood]]}` },
  ];
}
