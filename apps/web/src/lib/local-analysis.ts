"use client";
/**
 * 파일 업로드 방식의 브라우저 내 상태 (서버 저장 없음).
 *
 * 가정: M2에서는 서버에 analyses 행을 만들지 않으므로, 화자 선택 화면의 [id]는
 * 브라우저에서 만든 임시 ID다. 원문을 남기지 않기 위해 sessionStorage/localStorage에도 저장하지 않으며,
 * 새로고침하면 대화가 사라져 다시 올려야 한다. (M3에서 서버 analysisId로 이어진다.)
 */
import { track } from "@/lib/track";
import { useSyncExternalStore } from "react";
import type { ParseDiag, ParsedSummary, SelectedResult, WorkerRequest, WorkerResponse } from "@/workers/protocol";

export interface LocalState {
  consented: boolean;
  id: string | null;
  status: "idle" | "parsing" | "parsed" | "selecting" | "selected" | "error";
  progress: { phase: "read" | "parse"; ratio: number } | null;
  fileName: string | null;
  parsed: ParsedSummary | null;
  me: string | null;
  selected: SelectedResult | null;
  error: string | null;
  /** 대화를 어떻게 가져왔나 (분석 기록·측정용) */
  via: "upload" | "email";
  /** 결제는 됐는데 이 기기에 대화가 없어 다시 올리는 중이면, 이어 붙일 분석 */
  resume: { id: string; token: string } | null;
}

const initial: LocalState = {
  consented: false, id: null, status: "idle", progress: null, fileName: null,
  parsed: null, me: null, selected: null, error: null, resume: null, via: "upload",
};

/*
 * 동의와 '결제 후 다시 올리기' 정보는 탭 안에서 유지한다(sessionStorage, 대화 내용 아님).
 * 화면을 옮길 때 페이지가 통째로 다시 열리면(새 버전 배포 직후, 일부 휴대폰 브라우저) 메모리 상태가 사라져
 * 동의 화면으로 되돌아가는 문제가 있었다. 파싱한 대화는 지금처럼 메모리에만 둔다.
 */
const CONSENT_KEY = "ibyeolnote:consent";
const RESUME_KEY = "ibyeolnote:resume";
const session = {
  get(k: string): string | null { try { return sessionStorage.getItem(k); } catch { return null; } },
  set(k: string, v: string | null) { try { if (v === null) sessionStorage.removeItem(k); else sessionStorage.setItem(k, v); } catch { /* 저장소 차단 */ } },
};
const readResume = (): LocalState["resume"] => {
  try { return JSON.parse(session.get(RESUME_KEY) ?? "null"); } catch { return null; }
};

let state: LocalState = typeof window === "undefined"
  ? initial
  : { ...initial, consented: session.get(CONSENT_KEY) === "1", resume: readResume() };
const listeners = new Set<() => void>();
const set = (patch: Partial<LocalState>) => {
  state = { ...state, ...patch };
  listeners.forEach((l) => l());
};

let worker: Worker | null = null;
function getWorker(): Worker {
  if (worker) return worker;
  worker = new Worker(new URL("../workers/parse.worker.ts", import.meta.url), { type: "module" });
  worker.onmessage = (ev: MessageEvent<WorkerResponse>) => {
    const msg = ev.data;
    if (msg.type === "progress") set({ progress: { phase: msg.phase, ratio: msg.ratio } });
    else if (msg.type === "parsed") {
      track("parse_ok");
      if (msg.result.partialSavedAt) track("parse_partial");
      if (msg.result.diag) sendParseDiag(msg.result.diag);
      set({ status: "parsed", parsed: msg.result, progress: null });
    }
    else if (msg.type === "selected") set({ status: "selected", selected: msg.result });
    else if (msg.type === "error") { track("parse_fail", msg.code); set({ status: "error", error: msg.message, progress: null }); }
  };
  worker.onerror = () => { track("parse_fail", "worker_crash"); set({ status: "error", error: "파일을 읽는 중 문제가 생겼어요.", progress: null }); };
  return worker;
}
const send = (req: WorkerRequest) => getWorker().postMessage(req);

/** 파일 읽기 진단을 익명으로 보낸다 (숫자와 형식 모양만). 실패해도 화면에는 영향 없음 */
function sendParseDiag(d: ParseDiag) {
  void fetch("/api/parse-diag", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(d), keepalive: true }).catch(() => {});
}

/**
 * 고를 수 있는 파일 크기 상한. 파일은 조각으로 읽고 아주 길면 최근 부분만 남기므로(readExportBlob) 넉넉히 둔다.
 * 아이폰 카톡 '텍스트만' 내보내기도 몇 년치면 zip이 100MB를 훌쩍 넘는다.
 */
export const MAX_FILE_BYTES = 2 * 1024 * 1024 * 1024;

export const localAnalysis = {
  setConsent(consented: boolean) {
    session.set(CONSENT_KEY, consented ? "1" : null);
    set({ consented });
  },

  /** 화면 진입 시 동의 여부 (첫 렌더의 서버 스냅샷과 무관하게 실제 상태를 본다) */
  hasConsent(): boolean { return state.consented || session.get(CONSENT_KEY) === "1"; },

  setResume(resume: { id: string; token: string } | null) {
    session.set(RESUME_KEY, resume ? JSON.stringify(resume) : null);
    set({ resume });
  },

  parseFile(file: File, via: "upload" | "email" = "upload", more: File[] = []) {
    track("file_selected", more.length ? "multi" : "");
    if (file.size + more.reduce((s, f) => s + f.size, 0) > MAX_FILE_BYTES) {
      track("parse_fail", "too_big");
      set({ status: "error", error: "파일이 너무 커요(2GB 초과). 카톡에서 '텍스트만'으로 내보낸 파일인지 확인해 주세요." });
      return;
    }
    set({
      id: crypto.randomUUID(), status: "parsing", fileName: file.name, progress: { phase: "read", ratio: 0 }, via,
      parsed: null, me: null, selected: null, error: null,
    });
    send({ type: "parse", file, files: more.length ? [file, ...more] : undefined });
  },

  selectMe(me: string) {
    track("me_selected");
    set({ status: "selecting", me, selected: null, error: null });
    send({ type: "select", me });
  },

  /** 지금 대화를 어떻게 가져왔나 */
  via(): "upload" | "email" { return state.via; },

  /** 진행 중인 파싱도 즉시 멈추고, Worker 메모리의 원문까지 버린다 */
  reset() {
    worker?.terminate();
    worker = null;
    set({ ...initial, consented: state.consented, resume: state.resume });
  },
};

export function useLocalAnalysis(): LocalState {
  return useSyncExternalStore(
    (l) => { listeners.add(l); return () => listeners.delete(l); },
    () => state,
    () => initial,
  );
}
