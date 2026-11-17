/**
 * 메인 스레드 ↔ 파싱 Web Worker 메시지 형식.
 * 원문 텍스트는 Worker 안에만 머물고, 메인 스레드로는 아래 요약 데이터만 넘어온다.
 */
import type { ChatStats, ParseQuality, ParticipantPreview, SegmentPayload } from "@reconnect/analyzer";

export type WorkerRequest =
  | { type: "parse"; file: File; files?: File[] }
  | { type: "select"; me: string }
  | { type: "reset" };

export interface ParsedSummary {
  participants: ParticipantPreview[];
  messageCount: number;
  range: { start: string; end: string };
  quality: ParseQuality;
  /** 대화가 너무 길어 앞부분을 덜어 내고 최근 부분만 읽었는지 */
  truncated?: boolean;
  /** 파일에 적힌 '저장한 날짜'가 마지막 메시지보다 한참 뒤: 나뉜 대화의 일부만 올린 것 (저장한 날짜 ISO) */
  partialSavedAt?: string | null;
  /** 합쳐 읽은 파일 수 (여러 개 골랐거나 zip 안에 여러 조각) */
  fileCount?: number;
  /** 파일 읽기 진단 (숫자와 형식 모양만, 내용 없음) */
  diag?: ParseDiag;
}

export interface ParseDiag {
  fileKind: "txt" | "csv" | "zip" | "multi" | "other";
  files: number; parts: number; totalKb: number; messages: number; rangeDays: number;
  savedGapDays: number | null; unparsed: number; oddLines: number; oddShape: string | null; truncated: boolean;
}

export interface SelectedResult {
  stats: ChatStats;
  segments: SegmentPayload[];   // 서버로 보낼 마스킹·익명화된 구간
  safetyFlag: boolean;          // 전체 대화에서 자해 표현 감지 여부 (문장은 보내지 않음)
}

export type WorkerErrorCode = "unsupported" | "not_one_on_one" | "empty" | "no_chat" | "unknown";

export type WorkerResponse =
  | { type: "progress"; phase: "read" | "parse"; ratio: number }
  | { type: "parsed"; result: ParsedSummary }
  | { type: "selected"; result: SelectedResult }
  | { type: "error"; code: WorkerErrorCode; message: string };
