/**
 * 카카오톡 모바일 내보내기(.txt) 파서
 * - 외부 의존성 없음 (브라우저 / Web Worker / Cloudflare Workers / Node 공통)
 * - iOS 포맷:     "2024. 1. 15. 오후 3:24, 홍길동 : 메시지"
 *                 "2024. 1. 15. 15:24, 홍길동 : 메시지"   (24시간제 설정)
 * - Android 포맷: "2024년 1월 15일 오후 3:24, 홍길동 : 메시지"  (보조 지원)
 * - PC/Mac CSV 내보내기("Date,User,Message")는 csv.ts에서 처리한다.
 * - PC 텍스트 포맷("[홍길동] [오후 3:24] 메시지")은 지원하지 않는다.
 */
import { looksLikeKakaoCsv, parseKakaoCsv } from "./csv";
import { classify, type MessageKind } from "./kinds";
export type { MessageKind } from "./kinds";
export { classify } from "./kinds";
import { kstDate } from "./time";

export interface Message {
  ts: Date;
  sender: string;
  text: string;
  kind: MessageKind;
}

export interface SystemEvent {
  ts: Date;
  text: string;
}

export interface ParsedChat {
  title: string | null;        // "홍길동 님과 카카오톡 대화"
  /** 파일 맨 위 '저장한 날짜' (아이폰 내보내기). 마지막 메시지보다 한참 뒤면 대화의 일부만 담긴 파일이다 */
  savedAt?: Date | null;
  participants: string[];
  messages: Message[];
  systemEvents: SystemEvent[];
  unparsedLines: number;       // 포맷을 못 맞춘 줄 수 (품질 모니터링용)
  /** 날짜처럼 시작하는데 메시지로 못 읽은 줄 (형식이 바뀐 구간이 있다는 신호) */
  oddLines?: number;
  /** 그런 줄의 '모양'(숫자→9, 한글→가, 영문→a/A, 앞 24자만). 내용·이름은 들어가지 않는다 */
  oddLineShape?: string | null;
  contentLines: number;        // 비어 있지 않은 본문 줄 수 (헤더·날짜 구분선 제외). 품질 비율의 분모
}

// 날짜·시간 프리픽스: iOS "2024. 1. 15. 오후 3:24" / Android "2024년 1월 15일 오후 3:24"
const DATE_TIME =
  String.raw`(\d{4})(?:\.\s*|년\s*)(\d{1,2})(?:\.\s*|월\s*)(\d{1,2})(?:\.|일)\s*(오전|오후)?\s*(\d{1,2}):(\d{2})`;

// 메시지 줄: <날짜시간>, <보낸사람> : <내용>
const MSG_RE = new RegExp(`^${DATE_TIME},\\s(.+?)\\s:\\s?(.*)$`);
// 시스템 줄: <날짜시간>: <내용>  또는  <날짜시간>, <내용>(콜론 구분 없음)
const SYS_RE = new RegExp(`^${DATE_TIME}[:,]\\s*(.*)$`);
// 날짜 구분선: "2024년 1월 15일 월요일" 또는 "--------------- 2024년 1월 15일 월요일 ---------------"
const DAY_DIVIDER_RE = /^-*\s*\d{4}년\s*\d{1,2}월\s*\d{1,2}일\s*\S+요일\s*-*$/;
const SAVED_AT_RE = /^저장한 날짜\s*:/;

/** 날짜로 시작하는 듯한 줄: 2024.·2024년·2024-·24.·Jul 17·17 Jul·7/17/24 등 */
const DATEISH_RE = /^\s*(\d{4}\s*[.년\-/]|\d{1,2}[./]\d{1,2}[./]\d{2,4}|(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.?\s+\d|\d{1,2}\s+(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec))/i;

/** 줄의 '모양'만 (진단용): 숫자→9, 한글→가, 영문 대·소문자→A·a. 이름·내용이 들어가지 않게 첫 쉼표·콜론까지, 최대 24자 */
export function lineShape(line: string): string {
  const head = line.trim().slice(0, 40);
  const cut = head.search(/,\s*[^\d\s]|\s:\s/);
  return (cut > 0 ? head.slice(0, cut + 1) : head).slice(0, 24)
    .replace(/\d/g, "9").replace(/[가-힣]/g, "가").replace(/[A-Z]/g, "A").replace(/[a-z]/g, "a");
}

function toDate(m: RegExpMatchArray): Date {
  const [, y, mo, d, ampm, h, mi] = m;
  let hour = Number(h);
  if (ampm === "오후" && hour < 12) hour += 12;
  if (ampm === "오전" && hour === 12) hour = 0;
  return kstDate(Number(y), Number(mo), Number(d), hour, Number(mi));
}

export interface ParseOptions {
  /** 진행률 콜백 (0~1). progressEvery 줄마다 호출. Web Worker에서 진행률 표시용 */
  onProgress?: (ratio: number) => void;
  progressEvery?: number;
}

/** 모바일 .txt와 PC/Mac .csv를 내용으로 구분해 파싱한다 */
export function parseKakaoExport(raw: string, opts: ParseOptions = {}): ParsedChat {
  if (looksLikeKakaoCsv(raw)) return parseKakaoCsv(raw, opts);
  const lines = raw.replace(/^\uFEFF/, "").split(/\r?\n/);
  const { onProgress, progressEvery = 20000 } = opts;
  const messages: Message[] = [];
  const systemEvents: SystemEvent[] = [];
  let title: string | null = null;
  let savedAt: Date | null = null;
  let unparsed = 0;
  let contentLines = 0;
  let oddLines = 0;
  let oddLineShape: string | null = null;
  let last: Message | null = null;

  for (let i = 0; i < lines.length; i++) {
    if (onProgress && i % progressEvery === 0) onProgress(i / lines.length);
    const line = lines[i];
    if (i < 3 && /카카오톡 대화/.test(line)) { title = line.trim(); continue; }
    if (SAVED_AT_RE.test(line)) {
      const m = line.replace(SAVED_AT_RE, "").trim().match(new RegExp(`^${DATE_TIME}`));
      if (m && !savedAt) savedAt = toDate(m);
      continue;
    }
    if (line.trim() === "") { if (last) last.text += "\n"; continue; }
    if (DAY_DIVIDER_RE.test(line.trim())) { last = null; continue; }

    contentLines++;
    const m = line.match(MSG_RE);
    if (m) {
      const text = m[8] ?? "";
      last = { ts: toDate(m), sender: m[7].trim(), text, kind: classify(text) };
      messages.push(last);
      continue;
    }
    const s = line.match(SYS_RE);
    if (s) {
      systemEvents.push({ ts: toDate(s), text: s[7].trim() });
      last = null;
      continue;
    }
    // 날짜처럼 시작하는데 위 형식에 안 맞는 줄: 다른 형식의 메시지일 가능성이 크다 (진단용으로 모양만 센다)
    if (DATEISH_RE.test(line)) { oddLines++; oddLineShape ??= lineShape(line); }
    // 줄바꿈된 메시지의 연속 줄
    if (last) { last.text += "\n" + line; last.kind = "text"; continue; }
    unparsed++;
  }

  for (const msg of messages) msg.text = msg.text.replace(/\n+$/, "");
  onProgress?.(1);

  const participants = [...new Set(messages.map((m) => m.sender))];
  return { title, savedAt, participants, messages, systemEvents, unparsedLines: unparsed, contentLines, oddLines, oddLineShape };
}

/**
 * 여러 조각으로 나뉜 대화를 하나로 (zip 안 여러 .txt).
 * 가장 메시지가 많은 조각의 두 사람과 같은 사람들끼리의 조각만 합치고, 시간순으로 정렬해 겹치는 메시지는 하나만 남긴다.
 * 다른 사람이 나오는 조각(대화 중에 주고받은 다른 텍스트 파일 등)은 버린다.
 */
export function mergeParsedChats(chats: ParsedChat[]): ParsedChat {
  const withMsgs = chats.filter((c) => c.messages.length);
  if (withMsgs.length <= 1) return withMsgs[0] ?? chats[0];
  const main = [...withMsgs].sort((a, b) => b.messages.length - a.messages.length)[0];
  const people = new Set(main.participants);
  const same = withMsgs.filter((c) => c.participants.every((p) => people.has(p)));
  const all = same.flatMap((c) => c.messages).sort((a, b) => a.ts.getTime() - b.ts.getTime());
  const messages: Message[] = [];
  for (const m of all) {
    const prev = messages[messages.length - 1];
    if (prev && prev.ts.getTime() === m.ts.getTime() && prev.sender === m.sender && prev.text === m.text) continue;
    messages.push(m);
  }
  const saved = same.map((c) => c.savedAt?.getTime() ?? 0).filter(Boolean);
  return {
    title: main.title,
    savedAt: saved.length ? new Date(Math.max(...saved)) : null,
    participants: [...new Set(messages.map((m) => m.sender))],
    messages,
    systemEvents: same.flatMap((c) => c.systemEvents).sort((a, b) => a.ts.getTime() - b.ts.getTime()),
    unparsedLines: same.reduce((x, c) => x + c.unparsedLines, 0),
    oddLines: same.reduce((x, c) => x + (c.oddLines ?? 0), 0),
    oddLineShape: same.find((c) => c.oddLineShape)?.oddLineShape ?? null,
    contentLines: same.reduce((x, c) => x + c.contentLines, 0),
  };
}

export class NotOneOnOneError extends Error {
  constructor(public readonly participantCount: number) {
    super(`1:1 대화만 분석할 수 있어요. (감지된 참여자 ${participantCount}명)`);
    this.name = "NotOneOnOneError";
  }
}

/** 1:1 대화만 허용 (단톡방 차단) */
export function assertOneOnOne(chat: ParsedChat): void {
  if (chat.participants.length !== 2) throw new NotOneOnOneError(chat.participants.length);
}
