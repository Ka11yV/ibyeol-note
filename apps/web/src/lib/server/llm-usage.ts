import "server-only";
import { createOpenAICaller, type Usage } from "../analysis/openai-client";
import { db } from "./supabase";

/**
 * AI 사용량 기록과 비용 계산. 토큰 수만 저장한다(내용 없음).
 * 단가(1M 토큰당 달러)와 환율은 서버 설정으로 바꿀 수 있다:
 *   LLM_PRICE_INPUT_USD, LLM_PRICE_CACHED_USD, LLM_PRICE_OUTPUT_USD, USD_KRW
 * 기본값: gpt-5.5 표준 요금 (입력 $5 · 캐시 입력 $0.5 · 출력 $30, 2026-11 확인), 1달러 1,400원.
 */
const num = (v: string | undefined, d: number) => { const n = Number(v); return Number.isFinite(n) && n > 0 ? n : d; };
export const LLM_PRICE = {
  input: num(process.env.LLM_PRICE_INPUT_USD, 5),
  cached: num(process.env.LLM_PRICE_CACHED_USD, 0.5),
  output: num(process.env.LLM_PRICE_OUTPUT_USD, 30),
  usdKrw: num(process.env.USD_KRW, 1400),
};

/** 원 단위 비용 (캐시된 입력은 싼 단가) */
export function costKrw(u: { input_tokens: number; cached_tokens: number; output_tokens: number }): number {
  const fresh = Math.max(0, u.input_tokens - u.cached_tokens);
  const usd = (fresh * LLM_PRICE.input + u.cached_tokens * LLM_PRICE.cached + u.output_tokens * LLM_PRICE.output) / 1_000_000;
  return usd * LLM_PRICE.usdKrw;
}

let warned = false;
function record(u: Usage) {
  void db().from("llm_usage").insert({ kind: u.kind.slice(0, 40), model: u.model.slice(0, 60), input_tokens: u.input, cached_tokens: u.cached, output_tokens: u.output })
    .then(({ error }) => { if (error && !warned) { warned = true; console.warn("[llm-usage] 기록 실패 (0017_llm_usage.sql 적용 여부 확인)", { code: error.code }); } });
}

/** 사용량을 기록하는 AI 호출기 (서버 기능은 모두 이걸 쓴다) */
export const serverCaller = () => createOpenAICaller({ onUsage: record });

/** 호출 종류 → 기능·무료/유료 */
export const LLM_KIND: Record<string, { feature: "report" | "tarot"; paid: boolean; label: string }> = {
  relationship_coding: { feature: "report", paid: false, label: "분석: 행동 코딩(무료 1장)" },
  relationship_summary: { feature: "report", paid: false, label: "분석: 무료 1장" },
  relationship_repair: { feature: "report", paid: false, label: "분석: 형식 고치기" },
  relationship_analysis: { feature: "report", paid: true, label: "리포트: 상세 분석" },
  reply_help: { feature: "report", paid: true, label: "리포트: 답장 도우미" },
  tarot_preview: { feature: "tarot", paid: false, label: "타로: 무료 풀이" },
  tarot_deep: { feature: "tarot", paid: true, label: "타로: 깊은 풀이" },
  tarot_followup: { feature: "tarot", paid: true, label: "타로: 이어서 묻기" },
};
