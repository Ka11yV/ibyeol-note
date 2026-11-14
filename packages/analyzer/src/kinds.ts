/** 메시지 종류 분류 (모바일 .txt와 PC .csv 공통) */
export type MessageKind =
  | "text" | "photo" | "video" | "emoticon" | "file"
  | "voice" | "call" | "deleted" | "link";

const KIND_PATTERNS: [MessageKind, RegExp][] = [
  ["photo", /^(사진|사진 \d+장)$/],
  ["video", /^동영상$/],
  ["emoticon", /^이모티콘$/],
  ["deleted", /^(삭제된 메시지입니다\.?|메시지가 삭제되었습니다\.?)$/],
  ["file", /^파일:/],
  ["voice", /^음성메시지/],
  ["call", /^(보이스톡|페이스톡)/],
  ["link", /^https?:\/\/\S+$/],
];

export function classify(text: string): MessageKind {
  const t = text.trim();
  for (const [kind, re] of KIND_PATTERNS) if (re.test(t)) return kind;
  return "text";
}

