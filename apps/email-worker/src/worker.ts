/**
 * 일회용 이메일 수신 → 카톡 분석 (Cloudflare Email Workers 기준 스켈레톤)
 *
 * 흐름
 *  1) 웹에서 "이메일로 보내기" 선택 → 서버가 랜덤 주소 발급
 *       예: k7f3q9xm2a@in.내도메인.kr  (KV에 {sessionId, expiresAt} 저장, TTL 30분)
 *  2) 사용자가 카톡 iOS > 대화방 설정 > 대화 내용 내보내기 > "텍스트만" > 메일 앱으로 해당 주소에 전송
 *  3) 이 Worker가 메일 수신 → 주소 검증 → 첨부(.txt/.zip) 추출 → 파싱/마스킹/통계
 *  4) 결과(JSON)만 저장하고 원문은 메모리에서 폐기 → 웹 화면이 폴링/실시간으로 결과 표시
 *
 * 의존성: postal-mime (MIME 파싱), @reconnect/analyzer (zip 해제·파싱 공유)
 *
 * M1: 기존 스켈레톤을 공유 모듈 기준으로 옮기기만 했다. 저장소(KV → Supabase 내부 API),
 *     원문 암호화 임시 보관(TTL 10분), 에러 로그 본문 금지는 M6에서 구현한다.
 * 설정: Cloudflare 대시보드 > Email Routing > catch-all 규칙 → 이 Worker
 */
import PostalMime from "postal-mime";
import { assertOneOnOne, parseKakaoExport, readExportFile } from "@reconnect/analyzer";

interface Env {
  INBOX: KVNamespace;        // inbox:<localPart> → { sessionId, expiresAt, used }
  RESULTS: KVNamespace;      // result:<sessionId> → 파싱 요약 (원문 X)
}

const MAX_BYTES = 20 * 1024 * 1024;

export default {
  async email(message: ForwardableEmailMessage, env: Env): Promise<void> {
    const localPart = message.to.split("@")[0].toLowerCase();
    const raw = await env.INBOX.get(`inbox:${localPart}`, "json") as
      | { sessionId: string; expiresAt: number; used: boolean } | null;

    // 1. 주소 검증: 없음 / 만료 / 이미 사용 → 거절
    if (!raw || raw.used || Date.now() > raw.expiresAt) {
      message.setReject("이 주소는 만료되었거나 존재하지 않습니다.");
      return;
    }
    if (message.rawSize > MAX_BYTES) {
      message.setReject("파일이 너무 큽니다. '텍스트만' 옵션으로 내보내 주세요.");
      return;
    }
    // 일회용 처리: 바로 사용 표시 (재전송·스팸 방지)
    await env.INBOX.put(`inbox:${localPart}`, JSON.stringify({ ...raw, used: true }),
      { expirationTtl: 600 });

    try {
      // 2. 첨부 추출
      const email = await PostalMime.parse(message.raw);
      const text = extractChatText(email.attachments) ?? email.text ?? "";

      // 3. 파싱 (마스킹/통계는 사용자가 '나'를 선택한 뒤 웹에서 진행)
      const chat = parseKakaoExport(text);
      assertOneOnOne(chat);

      // 4. 원문 대신 참여자 이름만 임시 저장 → 웹에서 "어느 쪽이 나인가요?" 선택
      //    실제 구현: 원문은 암호화해 10분 TTL로만 보관하거나, 여기서 바로 분석까지 끝내기
      await env.RESULTS.put(`result:${raw.sessionId}`, JSON.stringify({
        status: "parsed",
        participants: chat.participants,
        messageCount: chat.messages.length,
      }), { expirationTtl: 600 });
    } catch (e) {
      await env.RESULTS.put(`result:${raw.sessionId}`,
        JSON.stringify({ status: "error", reason: (e as Error).message }), { expirationTtl: 600 });
    }
  },
};

function extractChatText(atts: { filename?: string | null; content: ArrayBuffer | Uint8Array | string }[]): string | null {
  for (const a of atts) {
    const name = (a.filename ?? "").toLowerCase();
    if (!name.endsWith(".txt") && !name.endsWith(".zip")) continue;
    const bytes = typeof a.content === "string"
      ? new TextEncoder().encode(a.content)
      : a.content instanceof Uint8Array ? a.content : new Uint8Array(a.content);
    return readExportFile(bytes, name);
  }
  return null;
}
