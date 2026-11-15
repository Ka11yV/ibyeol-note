/**
 * 샘플 리포트 만들기: 지어낸 대화(scripts/sample-chat/sample-chat.csv)를 실제 분석 파이프라인에 그대로 돌려
 * src/content/sample-report.json 에 저장한다. /sample 페이지가 이 파일을 보여 준다. OpenAI 비용 약 600원.
 * 사용법: pnpm build:sample      (대화를 바꾸려면 python3 scripts/sample-chat/generate.py > scripts/sample-chat/sample-chat.csv)
 * 실제 사용자 대화는 절대 넣지 않는다.
 */
import { readFileSync, writeFileSync } from "node:fs";
import {
  anonymize, assertOneOnOne, computeStats, detectSelfHarm, extractKeySegments, parseKakaoExport, readExportFile, toSegmentPayload,
} from "@reconnect/analyzer";
import { generateAnalysis } from "../src/lib/analysis/generate";
import { createOpenAICaller } from "../src/lib/analysis/openai-client";
import { AnalyzeRequestSchema, type StoredSummaryT } from "../src/lib/analysis/schema";

const CHAT = new URL("./sample-chat/sample-chat.csv", import.meta.url);
const OUT = new URL("../src/content/sample-report.json", import.meta.url);
const ME = "도윤";

const chat = parseKakaoExport(readExportFile(new Uint8Array(readFileSync(CHAT)), "sample-chat.csv"));
assertOneOnOne(chat);
const anon = anonymize(chat, ME);
const stats = computeStats({ ...chat, messages: anon, participants: ["나", "상대"] });
const safety = detectSelfHarm(chat.messages.map((m) => m.text));
if (safety) { console.error("샘플 대화에 자해 관련 표현이 감지됐어요. 대화를 고쳐 주세요."); process.exit(1); }

const req = AnalyzeRequestSchema.parse({
  stats,
  segments: toSegmentPayload(extractKeySegments(anon)),
  clientSafetyFlag: false,
  userContext: { status: "breakup", goal: "reunite", breakupReason: "내가 많이 지쳐서 잠깐 떨어져 있자고 했어요" },
});

const t0 = Date.now();
console.error("샘플 분석 중… (실제 파이프라인)");
const { output, meta } = await generateAnalysis(req, createOpenAICaller());
console.error(`완료: ${((Date.now() - t0) / 1000).toFixed(1)}초`, meta);

const summary: StoredSummaryT = {
  ...output.summary,
  dimensions: { me: output.report.me.dimensions, partner: output.report.partner.dimensions },
  mode: output.report.mode,
  goal: "reunite",
};
writeFileSync(OUT, JSON.stringify({
  note: "지어낸 대화(scripts/sample-chat)로 만든 예시 리포트. 실제 사용자 대화가 아님.",
  generatedAt: new Date().toISOString().slice(0, 10),
  stats, summary, report: output.report,
}, null, 2) + "\n");
console.error(`저장: ${OUT.pathname}`);
