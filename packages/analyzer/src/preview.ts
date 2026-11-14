/**
 * 화자 선택 화면용 예시 메시지와, 서버 전송용 페이로드 직렬화.
 */
import { maskText } from "./mask";
import type { Message, ParsedChat } from "./parser";
import { toKstIso } from "./time";

export interface ParticipantPreview {
  name: string;
  messageCount: number;
  samples: string[];   // 마스킹된 예시 메시지
}

/**
 * 참여자별로 "그 사람다운" 텍스트 메시지 n개를 고른다.
 * - 텍스트이고, 너무 짧지 않은(6자 이상) 한 줄 메시지만
 * - 대화 전체에 고르게 퍼지도록 뽑는다 (난수 없이 결정적)
 * - 실명·연락처 등은 maskText로 가린다
 * 참여자 이름 자체는 사용자가 고르는 데 필요하므로 그대로 둔다 (화면에만 표시, 서버 전송 안 함).
 */
export function previewParticipants(chat: ParsedChat, n = 3): ParticipantPreview[] {
  return chat.participants.map((name) => {
    const mine = chat.messages.filter((m) => m.sender === name);
    let pool = mine.filter((m) => m.kind === "text" && m.text.length >= 6 && !m.text.includes("\n"));
    if (pool.length < n) pool = mine.filter((m) => m.kind === "text" && m.text.trim() !== "");
    const picks: Message[] = [];
    for (let k = 0; k < Math.min(n, pool.length); k++) {
      picks.push(pool[Math.floor(((k + 0.5) / n) * pool.length)]);
    }
    return {
      name,
      messageCount: mine.length,
      samples: picks.map((m) => truncate(maskText(m.text, chat.participants), 60)),
    };
  });
}

const truncate = (s: string, max: number) => ([...s].length > max ? [...s].slice(0, max).join("") + "…" : s);

/** 명세 9-1의 segments 형식. sender는 이미 "나" / "상대"로 익명화되어 있어야 한다 */
export interface SegmentPayload {
  label: string;
  messages: { ts: string; sender: "나" | "상대"; text: string; kind: string }[];
}

export function toSegmentPayload(segments: { label: string; messages: Message[] }[]): SegmentPayload[] {
  return segments.map((seg) => ({
    label: seg.label,
    messages: seg.messages.map((m) => {
      if (m.sender !== "나" && m.sender !== "상대") {
        throw new Error("익명화되지 않은 메시지는 전송할 수 없어요.");
      }
      return { ts: toKstIso(m.ts), sender: m.sender, text: m.text, kind: m.kind };
    }),
  }));
}
