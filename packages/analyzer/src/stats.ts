/**
 * AI 없이 계산하는 정량 지표.
 * 결과(JSON)만 서버/AI로 보내고, 원문은 보내지 않는 구조를 전제로 함.
 */
import type { Message, ParsedChat } from "./parser";
import { kstHour, kstMonthKey, toKstIso } from "./time";

const SESSION_GAP_MIN = 6 * 60;   // 6시간 이상 공백 → 새 대화 세션
const REPLY_CAP_MIN = 24 * 60;    // 24시간 넘는 답장은 응답시간 통계에서 제외

const AFFECTION = /사랑|보고\s?싶|좋아해|자기야|애기야|❤|♥|😘|🥰/;
const APOLOGY = /미안|죄송|잘못했/;
const CONFLICT = /화났|짜증|서운|실망|그만하자|헤어지|됐어|왜 그래|어이없|진짜 너|맨날|항상 너/;
const LAUGH = /ㅋㅋ|ㅎㅎ|😂|🤣/;
const BREAKUP = /헤어지자|헤어져|그만하자|그만 만나|끝내자|끝내|연락하지\s?마|연락\s?하지\s?말/;
const WALKBACK = /미안|보고\s?싶|사랑|다시|아까\s?(말|건)|진심\s?아니|화나서|좋아해/;

// 애착 행동 지표 기준
const CHASE_GAP_MIN = 30;          // 답이 없는데 30분 이상 지나 다시 보냄 → 재촉
const SLOW_REPLY_MIN = 60;         // 같은 대화 안에서 60분 이상 걸린 답장
const LONG_TEXT = 40;              // 상대의 긴 메시지(감정·고민을 꺼낼 때가 많음)
const SHORT_REPLY = 5;             // 그에 대한 아주 짧은 답
const WALKBACK_WINDOW_MIN = 24 * 60;

export interface PersonStats {
  messages: number;
  avgLength: number;            // 텍스트 메시지 평균 글자 수
  initiations: number;          // 세션을 먼저 연 횟수
  initiationRate: number;       // 0~1
  medianReplyMin: number | null;
  lastWordRate: number;         // 세션의 마지막 메시지를 보낸 비율 (읽씹 당한 쪽 지표)
  questionRate: number;         // '?' 포함 비율
  affection: number;
  apology: number;
  conflict: number;
  laughRate: number;
  lateNightRate: number;        // 0~5시 메시지 비율
  doubleTextBursts: number;     // 답 없이 3개 이상 연속으로 보낸 묶음 수
  // ── 애착 행동 지표 (전체 대화에서 계산, 이전 결과에는 없을 수 있음) ──
  chaseCount?: number;          // 답이 없는 채로 30분 넘게 지나 다시 보낸 횟수 (불안 쪽 신호)
  slowReplyRate?: number;       // 같은 대화 안에서 60분 이상 걸린 답장 비율 (회피 쪽 신호)
  shortReplyToLongRate?: number;// 상대의 긴 메시지(40자+)에 5자 이하로 답한 비율 (회피 쪽 신호)
  breakupMentions?: number;     // 이별·연락 중단 언급 횟수
  breakupWalkbacks?: number;    // 그중 24시간 안에 본인이 사과·그리움·되돌림 말을 한 횟수 (항의 행동 신호)
}

export interface MonthlyPoint {
  month: string;                              // "2024-01"
  counts: Record<string, number>;
  medianReplyMin: Record<string, number | null>;
  affection: number;
  conflict: number;
}

export interface ChatStats {
  range: { start: string; end: string; days: number };
  totalMessages: number;
  sessions: number;
  people: Record<string, PersonStats>;
  monthly: MonthlyPoint[];
  coolingSignals: string[];     // 사람이 읽을 수 있는 변화 요약 (AI 프롬프트 재료)
}

const median = (xs: number[]): number | null => {
  if (!xs.length) return null;
  const s = [...xs].sort((a, b) => a - b);
  const mid = Math.floor(s.length / 2);
  return s.length % 2 ? s[mid] : Math.round((s[mid - 1] + s[mid]) / 2);
};
const minutes = (a: Date, b: Date) => (b.getTime() - a.getTime()) / 60000;

/** i번째부터 같은 사람이 이어 보낸 메시지(한 '차례')의 글자 수 합. 사진 등 텍스트가 아니면 길게 친다 */
function turnTextLength(msgs: Message[], i: number): number {
  let len = 0;
  for (let j = i; j < msgs.length && j < i + 10 && msgs[j].sender === msgs[i].sender; j++) {
    if (j > i && minutes(msgs[j - 1].ts, msgs[j].ts) >= SESSION_GAP_MIN) break;
    len += msgs[j].kind === "text" ? msgs[j].text.length : SHORT_REPLY + 1;
    if (len > SHORT_REPLY) break;
  }
  return len;
}

export function computeStats(chat: ParsedChat): ChatStats {
  const msgs = chat.messages;
  if (!msgs.length) throw new Error("메시지가 없습니다.");
  const names = chat.participants;

  const init = () => ({ count: 0, len: 0, textN: 0, init: 0, last: 0, q: 0,
    aff: 0, apo: 0, con: 0, laugh: 0, night: 0, burst: 0, replies: [] as number[],
    chase: 0, slow: 0, longIn: 0, shortToLong: 0, breakup: 0, walkback: 0, pendingBreakup: null as Date | null });
  const acc: Record<string, ReturnType<typeof init>> = {};
  names.forEach((n) => (acc[n] = init()));

  const monthly = new Map<string, { counts: Record<string, number>;
    replies: Record<string, number[]>; aff: number; con: number }>();

  let sessions = 0;
  let run = 0;
  for (let i = 0; i < msgs.length; i++) {
    const m = msgs[i];
    const prev = msgs[i - 1];
    const next = msgs[i + 1];
    const a = acc[m.sender];
    const mk = kstMonthKey(m.ts);
    if (!monthly.has(mk)) {
      monthly.set(mk, { counts: Object.fromEntries(names.map((n) => [n, 0])),
        replies: Object.fromEntries(names.map((n) => [n, []])), aff: 0, con: 0 });
    }
    const mo = monthly.get(mk)!;

    a.count++; mo.counts[m.sender]++;
    if (m.kind === "text") {
      a.textN++; a.len += m.text.length;
      if (a.pendingBreakup && minutes(a.pendingBreakup, m.ts) > WALKBACK_WINDOW_MIN) a.pendingBreakup = null;
      if (BREAKUP.test(m.text)) { a.breakup++; a.pendingBreakup = m.ts; }
      else if (a.pendingBreakup && WALKBACK.test(m.text)) { a.walkback++; a.pendingBreakup = null; }
      if (/\?/.test(m.text)) a.q++;
      if (AFFECTION.test(m.text)) { a.aff++; mo.aff++; }
      if (APOLOGY.test(m.text)) a.apo++;
      if (CONFLICT.test(m.text)) { a.con++; mo.con++; }
      if (LAUGH.test(m.text)) a.laugh++;
    }
    const h = kstHour(m.ts);
    if (h < 5) a.night++;

    // 세션 시작 판정
    const newSession = !prev || minutes(prev.ts, m.ts) >= SESSION_GAP_MIN;
    if (newSession) { sessions++; a.init++; }
    else if (prev.sender !== m.sender) {
      const gap = minutes(prev.ts, m.ts);
      // gap < 0: 내보내기 파일의 시각 역전(기기 시간 변경 등)은 통계에서 제외
      if (gap >= 0 && gap <= REPLY_CAP_MIN) { a.replies.push(gap); mo.replies[m.sender].push(gap); }
      if (gap >= SLOW_REPLY_MIN) a.slow++;
      if (prev.kind === "text" && prev.text.length >= LONG_TEXT) {
        a.longIn++;
        if (turnTextLength(msgs, i) <= SHORT_REPLY) a.shortToLong++;
      }
    } else if (minutes(prev.ts, m.ts) >= CHASE_GAP_MIN) {
      a.chase++;   // 같은 사람이 답을 못 받은 채 다시 보냄
    }
    // 세션 마지막 메시지
    if (!next || minutes(m.ts, next.ts) >= SESSION_GAP_MIN) a.last++;

    // 연속 메시지 묶음
    run = prev && prev.sender === m.sender && !newSession ? run + 1 : 1;
    if (run === 3) a.burst++;
  }

  const people: Record<string, PersonStats> = {};
  for (const n of names) {
    const a = acc[n];
    people[n] = {
      messages: a.count,
      avgLength: a.textN ? +(a.len / a.textN).toFixed(1) : 0,
      initiations: a.init,
      initiationRate: +(a.init / sessions).toFixed(2),
      medianReplyMin: median(a.replies),
      lastWordRate: +(a.last / sessions).toFixed(2),
      questionRate: a.textN ? +(a.q / a.textN).toFixed(2) : 0,
      affection: a.aff,
      apology: a.apo,
      conflict: a.con,
      laughRate: a.textN ? +(a.laugh / a.textN).toFixed(2) : 0,
      lateNightRate: +(a.night / a.count).toFixed(2),
      doubleTextBursts: a.burst,
      chaseCount: a.chase,
      slowReplyRate: a.replies.length ? +(a.slow / a.replies.length).toFixed(2) : 0,
      shortReplyToLongRate: a.longIn ? +(a.shortToLong / a.longIn).toFixed(2) : 0,
      breakupMentions: a.breakup,
      breakupWalkbacks: a.walkback,
    };
  }

  const monthlyArr: MonthlyPoint[] = [...monthly.entries()].map(([month, v]) => ({
    month,
    counts: v.counts,
    medianReplyMin: Object.fromEntries(names.map((n) => [n, median(v.replies[n])])),
    affection: v.aff,
    conflict: v.con,
  })).sort((x, y) => x.month.localeCompare(y.month));

  const start = msgs[0].ts, end = msgs[msgs.length - 1].ts;
  return {
    range: { start: toKstIso(start), end: toKstIso(end),
      days: Math.max(1, Math.round(minutes(start, end) / 1440)) },
    totalMessages: msgs.length,
    sessions,
    people,
    monthly: monthlyArr,
    coolingSignals: detectCooling(monthlyArr, names),
  };
}

/** 앞 절반 vs 마지막 구간 비교로 '식어감' 신호를 문장으로 추출 */
function detectCooling(monthly: MonthlyPoint[], names: string[]): string[] {
  if (monthly.length < 3) return [];
  const half = Math.floor(monthly.length / 2);
  const early = monthly.slice(0, half);
  const late = monthly.slice(-Math.min(2, monthly.length - half));
  const avg = (xs: (number | null)[]) => {
    const v = xs.filter((x): x is number => x !== null);
    return v.length ? v.reduce((s, x) => s + x, 0) / v.length : null;
  };
  const out: string[] = [];
  for (const n of names) {
    const c0 = avg(early.map((m) => m.counts[n])), c1 = avg(late.map((m) => m.counts[n]));
    if (c0 && c1 !== null && c1 < c0 * 0.6)
      out.push(`${n}: 월 메시지 수 ${Math.round(c0)} → ${Math.round(c1)} (${Math.round((1 - c1 / c0) * 100)}% 감소)`);
    const r0 = avg(early.map((m) => m.medianReplyMin[n])), r1 = avg(late.map((m) => m.medianReplyMin[n]));
    if (r0 !== null && r1 !== null && r1 > r0 * 1.8 && r1 - r0 > 5)
      out.push(`${n}: 답장 시간 중앙값 ${Math.round(r0)}분 → ${Math.round(r1)}분`);
  }
  const a0 = avg(early.map((m) => m.affection)), a1 = avg(late.map((m) => m.affection));
  if (a0 && a1 !== null && a1 < a0 * 0.5) out.push(`애정 표현 빈도 ${Math.round(a0)} → ${Math.round(a1)}회/월`);
  const k0 = avg(early.map((m) => m.conflict)), k1 = avg(late.map((m) => m.conflict));
  if (k0 !== null && k1 !== null && k1 > Math.max(2, k0 * 1.5)) out.push(`갈등 표현 빈도 ${Math.round(k0)} → ${Math.round(k1)}회/월`);
  return out;
}

export interface SegmentOptions { early: number; recent: number; window: number; maxConflicts: number }
export const DEFAULT_SEGMENT_OPTIONS: SegmentOptions = { early: 60, recent: 150, window: 15, maxConflicts: 5 };

/**
 * AI에 보낼 핵심 구간 추출 (시간순): 초기 대화 → 갈등 구간들 → 최근 대화.
 * 초기 대화는 관계가 좋았던 시기와 비교하기 위한 기준선(baseline)이다.
 * 구간끼리 겹치지 않게 하고, 대화가 짧으면 최근 대화 하나로 끝난다.
 */
export function extractKeySegments(msgs: Message[], opts: Partial<SegmentOptions> = {}) {
  const o = { ...DEFAULT_SEGMENT_OPTIONS, ...opts };
  const recentStart = Math.max(0, msgs.length - o.recent);
  const earlyEnd = recentStart > o.early ? o.early : 0;   // 최근 구간과 겹치면 초기 구간 생략

  const conflictIdx = msgs
    .map((m, i) => (m.kind === "text" && CONFLICT.test(m.text) ? i : -1))
    .filter((i) => i >= 0);
  // 서로 가까운 갈등 지점은 하나로 묶기
  const picks: number[] = [];
  for (const i of conflictIdx) if (!picks.length || i - picks[picks.length - 1] > o.window * 2) picks.push(i);

  const segments: { label: string; messages: Message[] }[] = [];
  if (earlyEnd > 0) segments.push({ label: "초기 대화", messages: msgs.slice(0, earlyEnd) });

  let cursor = earlyEnd;
  for (const i of picks.slice(-o.maxConflicts)) {
    const from = Math.max(cursor, i - o.window);
    const to = Math.min(recentStart, i + o.window);
    if (to - from < 4) continue;   // 다른 구간에 거의 다 포함되면 생략
    segments.push({ label: "갈등 구간", messages: msgs.slice(from, to) });
    cursor = to;
  }
  segments.push({ label: "최근 대화", messages: msgs.slice(recentStart) });
  return segments;
}
