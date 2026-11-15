/**
 * 로컬 확인용 (명세 10-6): 메일 한 통을 Worker 로직(handleEmail)에 그대로 넣어 로컬 웹 서버로 보낸다.
 * 사용법: pnpm --filter email-worker send:local <받는 주소> <.eml 파일 | 대화 파일(.txt/.csv/.zip)> [웹 주소=http://localhost:3000]
 *   대화 파일을 주면 카톡 '텍스트만 보내기'처럼 그 파일이 첨부된 메일을 만들어 보낸다.
 *   비밀값은 apps/web/.env.local 의 INTERNAL_API_SECRET / RAW_ENCRYPTION_KEY 를 쓴다.
 */
import { readFileSync } from "node:fs";
import { basename } from "node:path";
import { handleEmail } from "../src/handle";

const [to, file, base = "http://localhost:3000"] = process.argv.slice(2);
if (!to || !file) { console.error("사용법: send:local <받는 주소> <.eml 또는 대화 파일> [웹 주소]"); process.exit(1); }
const env = {
  WEB_INTERNAL_API_URL: base,
  INTERNAL_API_SECRET: process.env.INTERNAL_API_SECRET ?? "",
  RAW_ENCRYPTION_KEY: process.env.RAW_ENCRYPTION_KEY ?? "",
};
if (!env.INTERNAL_API_SECRET || !env.RAW_ENCRYPTION_KEY) { console.error("INTERNAL_API_SECRET / RAW_ENCRYPTION_KEY 가 없어요."); process.exit(1); }

const bytes = new Uint8Array(readFileSync(file));
let raw: Uint8Array;
if (file.endsWith(".eml")) {
  raw = bytes;
} else {
  const b = "LOCAL_BOUNDARY";
  const enc = Buffer.from(bytes).toString("base64").replace(/.{76}/g, "$&\r\n");
  const name = basename(file);
  raw = new TextEncoder().encode([
    `From: me@example.com\r\nTo: ${to}\r\nSubject: KakaoTalk 대화\r\nMIME-Version: 1.0\r\nContent-Type: multipart/mixed; boundary="${b}"\r\n\r\n`,
    `--${b}\r\nContent-Type: text/plain; charset=utf-8\r\n\r\n카카오톡 대화 내보내기\r\n`,
    `--${b}\r\nContent-Type: application/octet-stream; name="${name}"\r\nContent-Disposition: attachment; filename="${name}"\r\nContent-Transfer-Encoding: base64\r\n\r\n${enc}\r\n`,
    `--${b}--\r\n`,
  ].join(""));
}
const result = await handleEmail({ to, rawSize: raw.byteLength, raw, setReject: (r) => console.log("거절:", r) }, env);
console.log("결과:", result);
