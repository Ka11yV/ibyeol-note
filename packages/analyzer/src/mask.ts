/**
 * 개인정보 마스킹 + 화자 익명화.
 * AI로 보내기 전에 반드시 거친다.
 */
import type { Message, ParsedChat } from "./parser";

const RULES: [RegExp, string][] = [
  [/01[016789][-.\s]?\d{3,4}[-.\s]?\d{4}/g, "[전화번호]"],
  [/[\w.+-]+@[\w-]+\.[\w.-]+/g, "[이메일]"],
  [/\d{6}[-\s]?[1-4]\d{6}/g, "[주민번호]"],
  // 날짜(2024-01-15)는 계좌번호로 오인하지 않도록 제외
  [/(?<!\d)(?!(?:19|20)\d{2}-\d{1,2}-\d{1,2}(?!\d))\d{2,6}-\d{2,6}-\d{2,8}/g, "[계좌/번호]"],
  [/https?:\/\/\S+/g, "[링크]"],
  [/(서울|부산|대구|인천|광주|대전|울산|세종|경기|강원|충북|충남|전북|전남|경북|경남|제주)\S*\s\S+[시군구]\s\S+[로길동]\s?\d*/g, "[주소]"],
];

export function maskText(text: string, names: string[] = []): string {
  let out = text;
  for (const [re, rep] of RULES) out = out.replace(re, rep);
  // 대화 속에 등장하는 참여자 실명(성 제외 이름 포함)도 치환.
  // 성을 뺀 이름이 일반 단어와 겹칠 수 있지만(예: "하나"), 개인정보 쪽으로 보수적으로 가린다.
  for (const n of names) {
    if (n.length >= 2) out = out.split(n).join("[이름]");
    if (n.length === 3) out = out.split(n.slice(1)).join("[이름]");
  }
  return out;
}

/** me = 사용자가 고른 본인 이름. 결과 화자는 "나" / "상대" */
export function anonymize(chat: ParsedChat, me: string): Message[] {
  if (!chat.participants.includes(me)) throw new Error(`참여자 중 '${me}'를 찾을 수 없어요.`);
  return chat.messages.map((m) => ({
    ...m,
    sender: m.sender === me ? "나" : "상대",
    text: maskText(m.text, chat.participants),
  }));
}
