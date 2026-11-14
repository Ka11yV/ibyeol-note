/**
 * 개발 전용: analyze:sample 결과(JSON)를 결과 페이지에서 볼 수 있게 DB에 넣는다.
 * 사용법: pnpm dev:insert-sample <결과.json> [--paid] [--safety] [--chat <대화 파일>]
 *   --chat: 화면의 통계를 그 대화(메시지가 적은 쪽 = 나)로 계산한다. 없으면 예시 대화
 */
import { createHash, randomBytes } from "node:crypto";
import { readFileSync } from "node:fs";
import { createClient } from "@supabase/supabase-js";
import { basename } from "node:path";
import { anonymize, computeStats, parseKakaoExport, readExportFile } from "@reconnect/analyzer";

if (process.env.NODE_ENV === "production" || process.env.VERCEL_ENV === "production") {
  console.error("운영 환경에서는 실행할 수 없어요."); process.exit(1);
}
const args = process.argv.slice(2);
const [file] = args;
const flag = args.includes("--paid") ? "--paid" : undefined;
const chatIdx = args.indexOf("--chat");
if (!file) { console.error("사용법: pnpm dev:insert-sample <결과.json> [--paid]"); process.exit(1); }
const output = JSON.parse(readFileSync(file, "utf8"));
let chat, me: string;
if (chatIdx >= 0) {
  const path = args[chatIdx + 1];
  chat = parseKakaoExport(readExportFile(new Uint8Array(readFileSync(path)), basename(path)));
  const count = (p: string) => chat.messages.filter((m) => m.sender === p).length;
  me = [...chat.participants].sort((a, b) => count(a) - count(b))[0];
} else {
  chat = parseKakaoExport(readFileSync(new URL("../../../packages/analyzer/fixtures/ios_sample.txt", import.meta.url), "utf8"));
  me = "규민";
}
const stats = computeStats({ ...chat, messages: anonymize(chat, me), participants: ["나", "상대"] });

const token = randomBytes(32).toString("base64url");
const c = createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, { auth: { persistSession: false } });
const { data, error } = await c.from("analyses").insert({
  token_hash: createHash("sha256").update(token).digest("hex"),
  status: "ready", source: "upload", stats, summary: output.summary, report: output.report,
  is_paid: flag === "--paid", safety_flag: args.includes("--safety"),
}).select("id").single();
if (error) { console.error("실패:", error.message); process.exit(1); }
console.log(`/r/${data.id}?t=${token}`);
