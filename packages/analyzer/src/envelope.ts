/**
 * 메일 방식 전용: 받은 대화 파일을 잠시 보관할 때의 암호화와, 이메일 Worker ↔ 웹 서버 내부 요청의 서명.
 * Cloudflare Worker와 Node(Next.js) 양쪽에서 같은 코드를 쓰도록 WebCrypto(globalThis.crypto.subtle)만 사용한다.
 *
 * - 암호화: AES-256-GCM. 추가 인증 데이터(AAD)에 받은 주소(local part)를 넣어, 다른 주소의 보관함으로 옮겨 붙일 수 없게 한다.
 * - 서명: HMAC-SHA256(secret, "{timestamp}.{body}") 의 hex. 시각 차이 ±5분까지만 인정한다.
 */
const enc = new TextEncoder();

const b64 = (bytes: Uint8Array) => {
  let s = "";
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(s);
};
const unb64 = (s: string) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));

export class EnvelopeError extends Error {
  constructor(message: string) { super(message); this.name = "EnvelopeError"; }
}

async function aesKey(keyB64: string): Promise<CryptoKey> {
  let raw: Uint8Array;
  try { raw = unb64(keyB64); } catch { throw new EnvelopeError("RAW_ENCRYPTION_KEY 가 base64 형식이 아니에요."); }
  if (raw.byteLength !== 32) throw new EnvelopeError("RAW_ENCRYPTION_KEY 는 32바이트(base64)여야 해요.");
  return crypto.subtle.importKey("raw", raw as BufferSource, "AES-GCM", false, ["encrypt", "decrypt"]);
}

export interface Sealed { iv: string; data: string }

export async function seal(keyB64: string, bytes: Uint8Array, aad: string): Promise<Sealed> {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const out = await crypto.subtle.encrypt({ name: "AES-GCM", iv, additionalData: enc.encode(aad) }, await aesKey(keyB64), bytes as BufferSource);
  return { iv: b64(iv), data: b64(new Uint8Array(out)) };
}

export async function unseal(keyB64: string, sealed: Sealed, aad: string): Promise<Uint8Array> {
  try {
    const out = await crypto.subtle.decrypt(
      { name: "AES-GCM", iv: unb64(sealed.iv) as BufferSource, additionalData: enc.encode(aad) }, await aesKey(keyB64), unb64(sealed.data) as BufferSource,
    );
    return new Uint8Array(out);
  } catch (e) {
    if (e instanceof EnvelopeError) throw e;
    throw new EnvelopeError("보관한 파일을 열 수 없어요 (키 또는 주소 불일치).");
  }
}

export const INTERNAL_TOLERANCE_SEC = 300;

export async function signInternal(secret: string, timestamp: string, body: string): Promise<string> {
  const key = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const mac = new Uint8Array(await crypto.subtle.sign("HMAC", key, enc.encode(`${timestamp}.${body}`)));
  return Array.from(mac, (b) => b.toString(16).padStart(2, "0")).join("");
}

/** 길이가 같을 때만, 끝까지 비교 (시간 차이로 새지 않게) */
function constantEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

export async function verifyInternal(
  secret: string, timestamp: string | null, signature: string | null, body: string, nowSec = Math.floor(Date.now() / 1000),
): Promise<boolean> {
  if (!timestamp || !signature || !/^\d{9,11}$/.test(timestamp)) return false;
  if (Math.abs(nowSec - Number(timestamp)) > INTERNAL_TOLERANCE_SEC) return false;
  return constantEqual(signature.toLowerCase(), await signInternal(secret, timestamp, body));
}

export { b64 as toBase64, unb64 as fromBase64 };
