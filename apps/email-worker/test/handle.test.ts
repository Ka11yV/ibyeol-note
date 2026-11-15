import { describe, expect, it, vi } from "vitest";
import { unseal, verifyInternal } from "@reconnect/analyzer";
import { handleEmail, MAX_EMAIL_BYTES, type WorkerEnv } from "../src/handle";

const KEY = btoa(String.fromCharCode(...new Uint8Array(32).map((_, i) => 255 - i)));
const env: WorkerEnv = { WEB_INTERNAL_API_URL: "https://web.test/", INTERNAL_API_SECRET: "internal-secret", RAW_ENCRYPTION_KEY: KEY };
const CHAT = "도윤 님과 카카오톡 대화\n저장한 날짜 : 2026-09-20 00:40:00\n\n2026년 6월 1일 오전 8:52, 도윤 : 일어났어?\n2026년 6월 1일 오전 8:53, 서아 : 굿모닝 ㅎㅎ\n";

/** 카톡 '텍스트만 보내기'처럼 .txt 첨부가 하나 달린 메일 */
function eml(attachment: { name: string; body: string } | null): Uint8Array {
  const b = "BOUNDARY42";
  const parts = [
    `From: someone@example.com\r\nTo: k7f3q9xm2a@in.example.com\r\nSubject: KakaoTalk\r\nMIME-Version: 1.0\r\nContent-Type: multipart/mixed; boundary="${b}"\r\n\r\n`,
    `--${b}\r\nContent-Type: text/plain; charset=utf-8\r\n\r\n카카오톡 대화\r\n`,
  ];
  if (attachment) {
    const enc = Buffer.from(attachment.body, "utf8").toString("base64").replace(/.{76}/g, "$&\r\n");
    parts.push(`--${b}\r\nContent-Type: text/plain; charset=utf-8; name="${attachment.name}"\r\nContent-Disposition: attachment; filename="${attachment.name}"\r\nContent-Transfer-Encoding: base64\r\n\r\n${enc}\r\n`);
  }
  parts.push(`--${b}--\r\n`);
  return new TextEncoder().encode(parts.join(""));
}

function fakeServer(claimOk = true) {
  const calls: { op: string; body: Record<string, string>; signed: boolean }[] = [];
  const fetchImpl = vi.fn(async (url: string, init: RequestInit) => {
    expect(url).toBe("https://web.test/api/internal/inbox");
    const h = init.headers as Record<string, string>;
    const body = JSON.parse(String(init.body));
    const signed = await verifyInternal(env.INTERNAL_API_SECRET, h["X-Internal-Timestamp"], h["X-Internal-Signature"], String(init.body));
    calls.push({ op: body.op, body, signed });
    const ok = body.op !== "claim" || claimOk;
    return new Response(JSON.stringify({ ok }), { status: ok ? 200 : 404 });
  });
  return { calls, fetchImpl };
}

const mail = (raw: Uint8Array, over: Partial<{ to: string; rawSize: number }> = {}) => {
  const setReject = vi.fn();
  return { m: { to: "K7F3Q9XM2A@in.example.com", rawSize: raw.byteLength, raw, setReject, ...over }, setReject };
};

describe("handleEmail", () => {
  it("첨부를 암호화해 전달하고, 원문은 같은 주소로만 풀린다", async () => {
    const { calls, fetchImpl } = fakeServer();
    const { m, setReject } = mail(eml({ name: "KakaoTalk_Chat.txt", body: CHAT }));
    expect(await handleEmail(m, env, fetchImpl)).toBe("delivered");
    expect(setReject).not.toHaveBeenCalled();
    expect(calls.map((c) => c.op)).toEqual(["claim", "deliver"]);
    expect(calls.every((c) => c.signed)).toBe(true);
    const d = calls[1].body;
    expect(d.localPart).toBe("k7f3q9xm2a");
    expect(d.fileName).toBe("KakaoTalk_Chat.txt");
    expect(JSON.stringify(d)).not.toContain("일어났어");   // 평문이 실리지 않음
    const plain = new TextDecoder().decode(await unseal(KEY, { iv: d.iv, data: d.data }, "k7f3q9xm2a"));
    expect(plain).toBe(CHAT);
  });

  it("주소가 없거나 만료·사용됨(선점 실패) → 거절, 내용은 읽지 않음", async () => {
    const { calls, fetchImpl } = fakeServer(false);
    const { m, setReject } = mail(eml({ name: "a.txt", body: CHAT }));
    expect(await handleEmail(m, env, fetchImpl)).toBe("rejected_address");
    expect(setReject).toHaveBeenCalledOnce();
    expect(calls.map((c) => c.op)).toEqual(["claim"]);
  });

  it("20MB 넘으면 서버에 묻기 전에 거절", async () => {
    const { calls, fetchImpl } = fakeServer();
    const { m, setReject } = mail(eml(null), { rawSize: MAX_EMAIL_BYTES + 1 });
    expect(await handleEmail(m, env, fetchImpl)).toBe("rejected_size");
    expect(setReject.mock.calls[0][0]).toContain("텍스트만");
    expect(calls).toHaveLength(0);
  });

  it("주소 형식이 이상하면 거절", async () => {
    const { fetchImpl } = fakeServer();
    const { m } = mail(eml(null), { to: "../etc@in.example.com" });
    expect(await handleEmail(m, env, fetchImpl)).toBe("rejected_address");
  });

  it("대화 첨부가 없으면 실패 사유만 알림", async () => {
    const { calls, fetchImpl } = fakeServer();
    const { m } = mail(eml(null));
    expect(await handleEmail(m, env, fetchImpl)).toBe("failed_no_attachment");
    expect(calls.map((c) => [c.op, c.body.reason])).toEqual([["claim", undefined], ["fail", "no_attachment"]]);
  });
});
