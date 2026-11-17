/// <reference lib="webworker" />
/**
 * 브라우저 안에서만 도는 파싱 Worker.
 * - 원문은 이 Worker의 메모리에만 있고 네트워크·저장소로 내보내지 않는다 (fetch, storage 사용 금지).
 * - 대용량(수십만 줄) 파싱이 메인 스레드를 막지 않게 한다.
 */
import {
  anonymize, assertOneOnOne, assessParseQuality, computeStats, detectSelfHarm, extractKeySegments,
  mergeParsedChats, NotOneOnOneError, parseKakaoExport, previewParticipants, readExportBlob, toKstIso,
  toSegmentPayload, UnsupportedFileError, type ParsedChat,
} from "@reconnect/analyzer";
import type { WorkerErrorCode, WorkerRequest, WorkerResponse } from "./protocol";

declare const self: DedicatedWorkerGlobalScope;

let chat: ParsedChat | null = null;

const post = (msg: WorkerResponse) => self.postMessage(msg);

function fail(e: unknown) {
  // 에러 메시지에 대화 본문이 섞이지 않도록, 우리가 만든 에러만 문구를 그대로 쓴다
  let code: WorkerErrorCode = "unknown";
  let message = "파일을 읽는 중 문제가 생겼어요.";
  if (e instanceof UnsupportedFileError) { code = "unsupported"; message = e.message; }
  else if (e instanceof NotOneOnOneError) { code = "not_one_on_one"; message = e.message; }
  post({ type: "error", code, message });
}

self.onmessage = async (ev: MessageEvent<WorkerRequest>) => {
  const req = ev.data;
  try {
    if (req.type === "reset") { chat = null; return; }

    if (req.type === "parse") {
      chat = null;
      post({ type: "progress", phase: "read", ratio: 0 });
      // 큰 파일도 한 번에 메모리에 올리지 않고 조각으로 읽는다. 아주 길면 머리글 + 최근 부분만 (readExportBlob)
      const { text: raw, truncated, parts } = await readExportBlob(req.file, req.file.name);
      // zip 안에 대화가 여러 파일로 나뉘어 있으면 모두 읽어 시간순으로 합친다
      const parsed = parts && parts.length > 1
        ? mergeParsedChats(parts.map((p, i) => parseKakaoExport(p.text, {
            onProgress: (ratio) => post({ type: "progress", phase: "parse", ratio: (i + ratio) / parts.length }),
          })))
        : parseKakaoExport(raw, { onProgress: (ratio) => post({ type: "progress", phase: "parse", ratio }) });
      if (!parsed.messages.length) {
        post({ type: "error", code: "empty", message: "대화 메시지를 찾지 못했어요. 카톡에서 내보낸 파일이 맞는지 확인해 주세요." });
        return;
      }
      assertOneOnOne(parsed);
      chat = parsed;
      post({
        type: "parsed",
        result: {
          participants: previewParticipants(parsed),
          messageCount: parsed.messages.length,
          range: {
            start: toKstIso(parsed.messages[0].ts),
            end: toKstIso(parsed.messages[parsed.messages.length - 1].ts),
          },
          quality: assessParseQuality(parsed),
          truncated,
        },
      });
      return;
    }

    if (req.type === "select") {
      if (!chat) { post({ type: "error", code: "no_chat", message: "대화를 다시 올려 주세요." }); return; }
      const anon = anonymize(chat, req.me);
      const stats = computeStats({ ...chat, messages: anon, participants: ["나", "상대"] });
      const segments = toSegmentPayload(extractKeySegments(anon));
      const safetyFlag = detectSelfHarm(chat.messages.map((m) => m.text));
      post({ type: "selected", result: { stats, segments, safetyFlag } });
    }
  } catch (e) {
    fail(e);
  }
};
