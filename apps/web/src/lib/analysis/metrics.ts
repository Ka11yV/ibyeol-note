/**
 * 코딩 결과 → 관계 지표 (AI가 아니라 코드로 계산).
 * 고트만: 긍정:부정 비율(안정적인 관계는 갈등 중에도 약 5:1), 연결 시도에 다가간 비율(오래가는 커플은 약 86%,
 * 헤어진 커플은 약 33% — Gottman & Silver 1999), 네 가지 독의 사람별 빈도.
 */
import { CODE_KEYS, HORSEMEN, NEGATIVE_CODES, POSITIVE_CODES, type Code } from "./codes";
import type { TranscriptMessage } from "./transcript";

type Person = "나" | "상대";
const PEOPLE: Person[] = ["나", "상대"];

export interface BidResponse { toward: number; away: number; against: number; total: number; towardRate: number | null }

export interface RelationshipMetrics {
  codedMessages: number;
  totalMessages: number;
  codeCounts: Record<Person, Record<Code, number>>;
  positive: Record<Person, number>;
  negative: Record<Person, number>;
  /** 긍정:부정 비율. 부정이 0이면 null */
  ratio: number | null;
  horsemen: Record<Person, Record<"criticism" | "contempt" | "defensiveness" | "stonewalling", number>>;
  /** key = 반응한 사람. "상대의 연결 시도에 내가 어떻게 반응했나"는 bidResponses.나 */
  bidResponses: Record<Person, BidResponse>;
}

const zeroCodes = () => Object.fromEntries(CODE_KEYS.map((k) => [k, 0])) as Record<Code, number>;
const other = (p: Person): Person => (p === "나" ? "상대" : "나");

/** 연결 시도 이후 이 개수 안에 상대 답이 없으면 '외면'으로 본다 (구간 경계 안에서만) */
const REPLY_WINDOW = 4;

export function computeMetrics(msgs: TranscriptMessage[], codes: Map<string, Code[]>): RelationshipMetrics {
  const codeCounts = { 나: zeroCodes(), 상대: zeroCodes() };
  for (const m of msgs) for (const c of codes.get(m.id) ?? []) codeCounts[m.sender][c]++;

  const sum = (p: Person, list: Code[]) => list.reduce((n, c) => n + codeCounts[p][c], 0);
  const positive = { 나: sum("나", POSITIVE_CODES), 상대: sum("상대", POSITIVE_CODES) };
  const negative = { 나: sum("나", NEGATIVE_CODES), 상대: sum("상대", NEGATIVE_CODES) };
  const totalNeg = negative.나 + negative.상대;

  const bidResponses: Record<Person, BidResponse> = {
    나: { toward: 0, away: 0, against: 0, total: 0, towardRate: null },
    상대: { toward: 0, away: 0, against: 0, total: 0, towardRate: null },
  };
  msgs.forEach((m, i) => {
    if (!codes.get(m.id)?.includes("bid")) return;
    const responder = other(m.sender);
    // 같은 구간에서 이 시도 뒤 상대의 첫 메시지
    let reply: TranscriptMessage | undefined;
    let j = i + 1;
    for (; j < msgs.length && j <= i + REPLY_WINDOW && msgs[j].segment === m.segment; j++) {
      if (msgs[j].sender === responder) { reply = msgs[j]; break; }
    }
    const segmentEnded = j >= msgs.length || msgs[j]?.segment !== m.segment;
    const r = bidResponses[responder];
    if (!reply) {
      if (!segmentEnded) { r.away++; r.total++; }   // 구간이 잘려서 모르는 경우는 세지 않음
      return;
    }
    const rc = codes.get(reply.id) ?? [];
    if (rc.includes("turn_against")) r.against++;
    else if (rc.includes("turn_toward")) r.toward++;
    else if (rc.includes("turn_away")) r.away++;
    else return;   // 반응 코드가 없으면 판단 보류
    r.total++;
  });
  for (const p of PEOPLE) {
    const r = bidResponses[p];
    r.towardRate = r.total ? +(r.toward / r.total).toFixed(2) : null;
  }

  const horsemen = Object.fromEntries(
    PEOPLE.map((p) => [p, Object.fromEntries(HORSEMEN.map((h) => [h, codeCounts[p][h]]))]),
  ) as RelationshipMetrics["horsemen"];

  return {
    codedMessages: msgs.filter((m) => (codes.get(m.id)?.length ?? 0) > 0).length,
    totalMessages: msgs.length,
    codeCounts, positive, negative,
    ratio: totalNeg ? +((positive.나 + positive.상대) / totalNeg).toFixed(1) : null,
    horsemen, bidResponses,
  };
}
