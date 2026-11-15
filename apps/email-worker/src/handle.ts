/**
 * 일회용 주소로 온 메일 처리 (Cloudflare Email Worker에서 부르는 순수 로직 — 테스트에서는 가짜 fetch로 돌린다).
 *
 *  1) 크기 확인 (20MB 넘으면 거절, '텍스트만' 안내)
 *  2) 웹 서버에 주소 '선점'(claim): 없음·만료·이미 사용이면 거절 → 같은 주소로 두 번 받을 수 없다
 *  3) 첨부(.txt/.zip/.csv)를 꺼내 바로 암호화(AES-256-GCM, 주소를 AAD로) → 웹 서버에 전달(deliver)
 *     웹 서버는 암호문만 최대 10분 보관하고, 브라우저가 가져가는 순간 지운다.
 *  4) 문제가 있으면 fail(사유 코드만)
 *
 * 메일 본문·첨부·보낸 사람 주소는 어디에도 기록하지 않는다. 로그에는 주소의 일부와 사유 코드만.
 * 파싱(대화 읽기·마스킹)은 하지 않는다 — 업로드 방식과 똑같이 사용자의 브라우저에서 한다.
 */
import PostalMime from "postal-mime";
import { seal, signInternal } from "@reconnect/analyzer";

export const MAX_EMAIL_BYTES = 20 * 1024 * 1024;

export interface WorkerEnv {
  /** 웹 서버 주소 (예: https://ibyeolnote.com) */
  WEB_INTERNAL_API_URL: string;
  INTERNAL_API_SECRET: string;
  RAW_ENCRYPTION_KEY: string;
}

export interface IncomingMail {
  to: string;
  rawSize: number;
  raw: ReadableStream<Uint8Array> | ArrayBuffer | Uint8Array;
  setReject(reason: string): void;
}

export type HandleResult = "rejected_size" | "rejected_address" | "delivered" | "failed_no_attachment" | "failed_error";

const REJECT_ADDRESS = "이 주소는 만료되었거나 이미 사용되었어요. 이별노트에서 새 주소를 받아 주세요.";
const REJECT_SIZE = "파일이 너무 커요. 카톡에서 '텍스트만' 으로 내보내 주세요.";

type Fetch = (input: string, init: RequestInit) => Promise<Response>;

async function callInternal(env: WorkerEnv, body: Record<string, unknown>, fetchImpl: Fetch): Promise<Response> {
  const json = JSON.stringify(body);
  const ts = String(Math.floor(Date.now() / 1000));
  return fetchImpl(`${env.WEB_INTERNAL_API_URL.replace(/\/$/, "")}/api/internal/inbox`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Internal-Timestamp": ts,
      "X-Internal-Signature": await signInternal(env.INTERNAL_API_SECRET, ts, json),
    },
    body: json,
  });
}

const CHAT_FILE = /\.(txt|zip|csv)$/i;

export async function handleEmail(mail: IncomingMail, env: WorkerEnv, fetchImpl: Fetch = fetch): Promise<HandleResult> {
  const localPart = mail.to.split("@")[0].trim().toLowerCase();
  const tag = localPart.slice(0, 3);   // 로그용 (전체 주소는 남기지 않음)

  if (mail.rawSize > MAX_EMAIL_BYTES) { mail.setReject(REJECT_SIZE); return "rejected_size"; }
  if (!/^[a-z0-9]{8,16}$/.test(localPart)) { mail.setReject(REJECT_ADDRESS); return "rejected_address"; }

  const claim = await callInternal(env, { op: "claim", localPart }, fetchImpl);
  if (!claim.ok) { mail.setReject(REJECT_ADDRESS); return "rejected_address"; }

  try {
    const email = await PostalMime.parse(mail.raw);
    const att = email.attachments.find((a) => CHAT_FILE.test(a.filename ?? ""));
    if (!att) {
      await callInternal(env, { op: "fail", localPart, reason: "no_attachment" }, fetchImpl);
      return "failed_no_attachment";
    }
    const bytes = typeof att.content === "string"
      ? new TextEncoder().encode(att.content)
      : att.content instanceof Uint8Array ? att.content : new Uint8Array(att.content);
    const sealed = await seal(env.RAW_ENCRYPTION_KEY, bytes, localPart);
    const res = await callInternal(env, {
      op: "deliver", localPart, fileName: (att.filename ?? "chat.txt").slice(0, 120), iv: sealed.iv, data: sealed.data,
    }, fetchImpl);
    if (!res.ok) throw new Error(`deliver ${res.status}`);
    return "delivered";
  } catch (e) {
    console.error("[email] 처리 실패", { tag, name: (e as Error)?.name });
    await callInternal(env, { op: "fail", localPart, reason: "processing" }, fetchImpl).catch(() => {});
    return "failed_error";
  }
}
