"use client";
/**
 * 파일 업로드 방식의 브라우저 내 상태 (서버 저장 없음).
 *
 * 가정: M2에서는 서버에 analyses 행을 만들지 않으므로, 화자 선택 화면의 [id]는
 * 브라우저에서 만든 임시 ID다. 원문을 남기지 않기 위해 sessionStorage/localStorage에도 저장하지 않으며,
 * 새로고침하면 대화가 사라져 다시 올려야 한다. (M3에서 서버 analysisId로 이어진다.)
 */
import { useSyncExternalStore } from "react";
import type { ParsedSummary, SelectedResult, WorkerRequest, WorkerResponse } from "@/workers/protocol";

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
  /** 결제는 됐는데 이 기기에 대화가 없어 다시 올리는 중이면, 이어 붙일 분석 */
  resume: { id: string; token: string } | null;
}

const initial: LocalState = {
  consented: false, id: null, status: "idle", progress: null, fileName: null,
  parsed: null, me: null, selected: null, error: null, resume: null,
};

let state: LocalState = initial;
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
    else if (msg.type === "parsed") set({ status: "parsed", parsed: msg.result, progress: null });
    else if (msg.type === "selected") set({ status: "selected", selected: msg.result });
    else if (msg.type === "error") set({ status: "error", error: msg.message, progress: null });
  };
  worker.onerror = () => set({ status: "error", error: "파일을 읽는 중 문제가 생겼어요.", progress: null });
  return worker;
}
const send = (req: WorkerRequest) => getWorker().postMessage(req);

/** 최대 업로드 크기. 압축 해제 후 상한과 같게 둔다 */
export const MAX_FILE_BYTES = 100 * 1024 * 1024;

export const localAnalysis = {
  setConsent(consented: boolean) { set({ consented }); },

  setResume(resume: { id: string; token: string } | null) { set({ resume }); },

  parseFile(file: File) {
    if (file.size > MAX_FILE_BYTES) {
      set({ status: "error", error: "파일이 너무 커요. 카톡에서 '텍스트만'으로 내보내 주세요." });
      return;
    }
    set({
      id: crypto.randomUUID(), status: "parsing", fileName: file.name, progress: { phase: "read", ratio: 0 },
      parsed: null, me: null, selected: null, error: null,
    });
    send({ type: "parse", file });
  },

  selectMe(me: string) {
    set({ status: "selecting", me, selected: null, error: null });
    send({ type: "select", me });
  },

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
