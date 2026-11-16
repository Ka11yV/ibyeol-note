/**
 * M3 확인용: 대화 파일 → (브라우저와 같은) 파싱·마스킹·통계 → OpenAI 분석 → JSON 출력. DB는 쓰지 않는다.
 * 사용법: pnpm analyze:sample <파일.txt|csv|zip> <내 이름|@fewer> [--goal reunite|understand|move_on] [--summary]
 *   --summary: 결제 전 무료 요약만 (작은 모델)
 *   --chain: 무료 요약(앞 장들)을 먼저 만들고, 그걸 이어 쓰는 상세 리포트까지 (실제 결제 후 흐름)
 *   @fewer: 메시지가 적은 쪽을 '나'로 본다 (이름을 터미널에 쓰지 않기 위해)
 *   (apps/web/.env.local 의 OPENAI_API_KEY 사용)
 */
import { readFileSync } from "node:fs";
import { basename, resolve } from "node:path";
import {
  anonymize, assertOneOnOne, computeStats, detectSelfHarm, extractKeySegments, parseKakaoExport,
  readExportFile, toSegmentPayload,
} from "@reconnect/analyzer";
import { generateAnalysis, generateSummary, SUMMARY_MODEL_DEFAULT } from "../src/lib/analysis/generate";
import { createOpenAICaller, DEFAULT_MODEL } from "../src/lib/analysis/openai-client";
import { AnalysisOutputLLM, AnalyzeRequestSchema } from "../src/lib/analysis/schema";
import { enforceConsistency, findBannedAdviceDetailed, findGarbledFields } from "../src/lib/analysis/validate";
import type { CallModel } from "../src/lib/analysis/generate";

const args = process.argv.slice(2);
const [file, meArg] = args;
const goalIdx = args.indexOf("--goal");
const goal = (goalIdx >= 0 ? args[goalIdx + 1] : "understand") as "reunite" | "understand" | "move_on";
if (!file || !meArg) {
  console.error("사용법: pnpm analyze:sample <파일> <내 이름>");
  process.exit(1);
}
if (!process.env.OPENAI_API_KEY) {
  console.error("OPENAI_API_KEY 가 없어요. apps/web/.env.local 에 넣어 주세요.");
  process.exit(1);
}

const path = resolve(process.env.INIT_CWD ?? process.cwd(), file);
const chat = parseKakaoExport(readExportFile(new Uint8Array(readFileSync(path)), basename(path)));
assertOneOnOne(chat);
const me = meArg === "@fewer"
  ? [...chat.participants].sort((a, b) => chat.messages.filter((m) => m.sender === a).length - chat.messages.filter((m) => m.sender === b).length)[0]
  : meArg;
const anon = anonymize(chat, me);
const req = AnalyzeRequestSchema.parse({
  stats: computeStats({ ...chat, messages: anon, participants: ["나", "상대"] }),
  segments: toSegmentPayload(extractKeySegments(anon)),
  clientSafetyFlag: detectSelfHarm(chat.messages.map((m) => m.text)),
  userContext: { status: "breakup", goal },
});

const t0 = Date.now();
if (args.includes("--summary")) {
  const model = process.env.OPENAI_SUMMARY_MODEL || SUMMARY_MODEL_DEFAULT;
  console.error(`무료 요약 중… (model: ${model})`);
  const r = await generateSummary(req, createOpenAICaller(), model);
  console.error(`완료: ${((Date.now() - t0) / 1000).toFixed(1)}초`, r.meta);
  console.log(JSON.stringify(r.summary, null, 2));
  process.exit(0);
}
console.error(`분석 중… (model: ${process.env.OPENAI_MODEL || DEFAULT_MODEL})`);
// 로컬 디버깅: 금지 조언 검사에 걸린 문장을 터미널에만 보여준다 (서버에는 이 래퍼가 없음)
const base = createOpenAICaller();
const caller: CallModel = async (r) => {
  const res = await base(r);
  if (res.ok && r.schemaName === "relationship_analysis") {
    const p = AnalysisOutputLLM.safeParse(JSON.parse(res.text));
    if (p.success) {
      const c = enforceConsistency(p.data);
      for (const h of findBannedAdviceDetailed(c)) console.error(`[금지 조언 검사] ${h.label} @${h.path.join(".")}: …${h.snippet}…`);
      for (const g of findGarbledFields(c)) console.error(`[깨진 문장 검사] @${g.path.join(".")}: …${g.snippet}…`);
    }
  }
  return res;
};
let firstReading = null;
if (args.includes("--chain")) {
  const sm = await generateSummary(req, createOpenAICaller(), process.env.OPENAI_SUMMARY_MODEL || SUMMARY_MODEL_DEFAULT);
  firstReading = sm.summary.preview ?? null;
  console.error("앞 장들:", JSON.stringify(firstReading, null, 2));
}
const result = await generateAnalysis(req, caller, firstReading);
console.error(`완료: ${((Date.now() - t0) / 1000).toFixed(1)}초, safety=${result.safetyFlag}`, result.meta);
console.log(JSON.stringify(result.output, null, 2));
