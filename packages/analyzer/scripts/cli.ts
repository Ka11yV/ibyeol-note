/**
 * 로컬 테스트용 CLI
 * 사용법: pnpm analyze:cli <파일.txt> <내 이름>
 */
import { readFileSync } from "node:fs";
import { basename } from "node:path";
import {
  parseKakaoExport, assertOneOnOne, computeStats, extractKeySegments, anonymize,
  assessParseQuality, readExportFile,
} from "../src/index";

const [file, me] = process.argv.slice(2);
if (!file || !me) {
  console.error("사용법: pnpm analyze:cli <파일.txt> <내 이름>");
  process.exit(1);
}

const chat = parseKakaoExport(readExportFile(new Uint8Array(readFileSync(file)), basename(file)));
assertOneOnOne(chat);
const anon = { ...chat, messages: anonymize(chat, me), participants: ["나", "상대"] };
const stats = computeStats(anon);
const segments = extractKeySegments(anon.messages);

console.log("== 파싱 결과 ==");
console.log({ title: chat.title, participants: chat.participants,
  messages: chat.messages.length, systemEvents: chat.systemEvents.length,
  unparsedLines: chat.unparsedLines, quality: assessParseQuality(chat) });
console.log("\n== 통계 ==");
console.log(JSON.stringify(stats, null, 2));
console.log("\n== AI 전송용 핵심 구간 (마스킹됨) ==");
for (const s of segments) {
  console.log(`\n[${s.label}] ${s.messages.length}개`);
  for (const m of s.messages.slice(0, 8)) console.log(`  ${m.sender}: ${m.text.replace(/\n/g, " / ")}`);
}
