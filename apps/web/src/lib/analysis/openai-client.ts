/**
 * OpenAI Responses API로 CallModel 구현.
 * - 구조화 출력: zodTextFormat (strict JSON schema)
 * - store: false → OpenAI 쪽에 응답을 저장하지 않음 (API 데이터는 기본적으로 학습에 쓰이지 않음)
 */
import OpenAI from "openai";
import { zodTextFormat } from "openai/helpers/zod";
import type { CallModel, Effort } from "./generate";

export const DEFAULT_MODEL = "gpt-5.5";

/** 호출 한 번의 토큰 수 (내용 없음). 서버에서는 lib/server/llm-usage.ts 가 받아 비용 계산용으로 저장한다 */
export interface Usage { kind: string; model: string; input: number; cached: number; output: number }

export function createOpenAICaller(opts: { apiKey?: string; model?: string; onUsage?: (u: Usage) => void } = {}): CallModel {
  const client = new OpenAI({ apiKey: opts.apiKey ?? process.env.OPENAI_API_KEY, timeout: 240_000, maxRetries: 2 });
  const defaultModel = opts.model || process.env.OPENAI_MODEL || DEFAULT_MODEL;   // 빈 값이면 기본 모델

  return async ({ system, schema, schemaName, turns, effort, model: modelOverride }) => {
    const model = modelOverride ?? defaultModel;
    const format = zodTextFormat(schema, schemaName);
    try {
      // parse()가 아닌 create()를 쓰고 검증은 generate.ts에서 직접 한다 (실패 시 재시도 메시지를 만들기 위해)
      const res = await client.responses.create({
        model,
        instructions: system,
        input: turns.map((t) => ({ role: t.role, content: t.content })),
        text: { format: { type: format.type, name: format.name, schema: format.schema, strict: format.strict } },
        reasoning: { effort: (process.env.OPENAI_REASONING_EFFORT as Effort | undefined) || effort },
        max_output_tokens: 24_000,
        store: false,
      });
      // 비용 추적용: 토큰 수만 남긴다 (내용 없음)
      const u = res.usage;
      if (u) {
        console.info("[analysis] usage", {
          schemaName, model, input: u.input_tokens, cached: u.input_tokens_details?.cached_tokens ?? 0,
          output: u.output_tokens, reasoning: u.output_tokens_details?.reasoning_tokens ?? 0,
        });
        try {
          opts.onUsage?.({ kind: schemaName, model, input: u.input_tokens, cached: u.input_tokens_details?.cached_tokens ?? 0, output: u.output_tokens });
        } catch { /* 기록 실패는 무시 */ }
      }

      for (const item of res.output) {
        if (item.type === "message") {
          for (const c of item.content) if (c.type === "refusal") return { ok: false, reason: "refusal" };
        }
      }
      if (res.status === "incomplete") {
        return { ok: false, reason: "incomplete", detail: res.incomplete_details?.reason ?? undefined };
      }
      if (!res.output_text) return { ok: false, reason: "error", detail: "empty_output" };
      return { ok: true, text: res.output_text };
    } catch (e) {
      // 에러 객체에는 요청 본문이 들어 있을 수 있으므로 상태 코드·이름만 남긴다
      const status = e instanceof OpenAI.APIError ? e.status : undefined;
      console.error("[analysis] openai call failed", { schemaName, name: (e as Error)?.name, status });
      return { ok: false, reason: "error", detail: status ? `http_${status}` : (e as Error)?.name };
    }
  };
}
