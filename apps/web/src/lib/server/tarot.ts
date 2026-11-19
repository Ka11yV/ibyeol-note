import "server-only";
import { randomInt } from "node:crypto";
import { DECK_SIZE } from "../tarot/deck";
import { detectSelfHarm } from "@reconnect/analyzer";
import { AnalysisFailedError } from "../analysis/generate";
import { DEFAULT_MODEL } from "../analysis/openai-client";
import { serverCaller } from "./llm-usage";
import { generateTarotDeep, generateTarotFollowup, generateTarotPreview, hookLead } from "../tarot/deep";
import { SUMMARY_MODEL_DEFAULT } from "../analysis/generate";
import {
  DrawnCardsSchema, FOLLOWUP_LIMIT, isDeepV2, TarotContextSchema, TarotPreviewOutput, type TarotContext, type DrawnCard, type TarotPreviewT, type StoredTarotDeep, type TarotCreate, type TarotFollowup, type TarotKind, type TarotSituation,
} from "../tarot/spread";
import { computeVerdict, type TarotVerdict } from "../tarot/verdict";
import { db } from "./supabase";
import { tagRefSource } from "./analyses";
import { isUuid, newAccessToken, verifyToken } from "./token";

/**
 * 타로: 카드는 서버가 뽑는다(다시 뽑아 원하는 카드를 고르지 못하게). 무료로 카드와 뜻, 결제하면 깊은 풀이.
 * 직접 쓴 질문은 깊은 풀이를 만든 즉시 지운다.
 */
/** 타로는 하루에 한 번 (한국 시간 자정에 다시 열림). 운영자는 제한 없음 */
export const TAROT_PER_IP_PER_DAY = 1;
const kstMidnightIso = () => { const d = new Date(Date.now() + 9 * 3_600_000); d.setUTCHours(0, 0, 0, 0); return new Date(d.getTime() - 9 * 3_600_000).toISOString(); };
/**
 * 타로는 무료 미끼: 다섯 장·깊은 풀이·이어서 묻기를 결제 없이 연다 (매출은 대화 분석 리포트에서).
 * 비용을 줄이려고 무료 풀이는 작은 모델로 만든다. TAROT_FREE=false 로 되돌리면 예전처럼 결제 뒤에 연다.
 */
export const TAROT_FREE = process.env.TAROT_FREE !== "false";
const unlocked = (r: { is_paid: boolean }) => r.is_paid || TAROT_FREE;
const tarotModel = (paid: boolean) => paid
  ? process.env.OPENAI_TAROT_MODEL || process.env.OPENAI_MODEL || DEFAULT_MODEL
  : process.env.OPENAI_SUMMARY_MODEL || SUMMARY_MODEL_DEFAULT;
const GENERATING_STUCK_MS = 5 * 60_000;

/** 78장에서 겹치지 않게 5장(앞 3장 무료, 뒤 2장은 결제 후 공개), 각 장은 1/3 확률로 역방향 */
export function drawCards(rand: (max: number) => number = randomInt, count = 5): DrawnCard[] {
  const deck = Array.from({ length: DECK_SIZE }, (_, i) => i);
  const out: DrawnCard[] = [];
  for (let i = 0; i < count; i++) {
    const [n] = deck.splice(rand(deck.length), 1);
    out.push({ n, reversed: rand(3) === 0 });
  }
  return out;
}

export interface TarotView {
  id: string; kind: TarotKind; situation: TarotSituation; cards: DrawnCard[];
  isPaid: boolean; status: "drawn" | "generating" | "ready" | "failed"; deep: StoredTarotDeep | null; safetyFlag: boolean; hasQuestion: boolean;
  /** 결제 전에도 '더 펼칠 카드가 있다'는 건 알려 준다 (카드 내용은 결제 후에만) */
  extraCount: number;
  createdAt: string;
  /** 카드의 답 (다섯 장 전부로 서버가 계산, 결제 전에도 판정 한마디만 보낸다). 위기 신호가 있으면 보여 주지 않는다 */
  verdict: Omit<TarotVerdict, "score"> | null;
  /** 카드 뽑기 전에 고른 짧은 상황 (없으면 null) */
  context: TarotContext | null;
}

interface Row {
  id: string; token_hash: string; kind: TarotKind; situation: TarotSituation; question: string | null; cards: unknown;
  is_paid: boolean; status: TarotView["status"]; generating_since: string | null; ai_reading: StoredTarotDeep | null; safety_flag: boolean;
  created_at: string;
  context?: unknown;
}

/** 저장된 상황 (마이그레이션 0012 전이거나 비어 있으면 null) */
const ctxOf = (r: Row): TarotContext | null => {
  const p = TarotContextSchema.safeParse(r.context);
  return p.success && Object.keys(p.data).length ? p.data : null;
};

async function load(id: string, token: string | null): Promise<Row | null> {
  if (!isUuid(id)) return null;
  const { data } = await db().from("tarot_readings")
    .select("*")   // context 칸은 마이그레이션 0012 뒤에만 있어서, 이름을 나열하지 않는다
    .eq("id", id).gt("expires_at", new Date().toISOString()).maybeSingle();
  if (!data || !verifyToken(token, data.token_hash)) return null;
  return data as Row;
}

/** 결제 전에는 앞 3장만 내보낸다 (뒤 2장은 페이지 소스에서도 보이지 않게) */
const toView = (r: Row): TarotView => {
  const all = DrawnCardsSchema.parse(r.cards);
  return {
  id: r.id, kind: r.kind, situation: r.situation, cards: unlocked(r) ? all : all.slice(0, 3), extraCount: unlocked(r) ? 0 : all.length - 3,
  isPaid: r.is_paid, status: r.status, deep: unlocked(r) ? r.ai_reading : null, safetyFlag: r.safety_flag,
  hasQuestion: !!r.question, createdAt: r.created_at,
  context: ctxOf(r),
  verdict: r.safety_flag ? null : (({ score: _s, ...v }) => v)(computeVerdict(all, r.kind, r.situation)),
  };
};

export async function getTarot(id: string, token: string | null): Promise<TarotView | null> {
  const r = await load(id, token);
  return r ? toView(r) : null;
}

export type CreateTarotResult = { ok: true; id: string; token: string } | { ok: false; error: "rate_limited" };

export async function createTarot(req: TarotCreate, ipHash: string, skipLimit = false, refSource: string | null = null): Promise<CreateTarotResult> {
  if (!skipLimit) {
  const { count, error: cErr } = await db().from("tarot_readings").select("id", { count: "exact", head: true })
    .eq("client_ip_hash", ipHash).gte("created_at", kstMidnightIso());
  if (cErr || count === null) throw new Error(`tarot count failed: ${cErr?.code ?? "null_count"}`);
  if (count >= TAROT_PER_IP_PER_DAY) return { ok: false, error: "rate_limited" };
  }

  const { token, hash } = newAccessToken();
  const question = req.kind === "custom" ? req.question ?? null : null;
  const row: Record<string, unknown> = {
    token_hash: hash, kind: req.kind, situation: req.situation, question, cards: drawCards(),
    safety_flag: req.clientSafetyFlag || (question ? detectSelfHarm([question]) : false), client_ip_hash: ipHash,
  };
  const ctx = req.context && Object.keys(req.context).length ? req.context : null;
  let { data, error } = await db().from("tarot_readings").insert(ctx ? { ...row, context: ctx } : row).select("id").single();
  // 마이그레이션 0012 전: 상황 칸이 없으면 상황 없이 저장 (풀이는 예전처럼)
  if (error && ctx && (error.code === "PGRST204" || error.code === "42703")) {
    ({ data, error } = await db().from("tarot_readings").insert(row).select("id").single());
  }
  if (error || !data) throw new Error(`tarot insert failed: ${error?.code ?? "unknown"}`);
  if (refSource) await tagRefSource("tarot_readings", data.id as string, refSource);
  return { ok: true, id: data.id as string, token };
}

/** 저장된 첫 풀이 (칸이 아직 없거나 비어 있으면 null) */
async function readPreview(id: string): Promise<TarotPreviewT | null> {
  const { data, error } = await db().from("tarot_readings").select("preview").eq("id", id).maybeSingle();
  if (error || !data?.preview) return null;
  const p = TarotPreviewOutput.safeParse(data.preview);
  return p.success ? p.data : null;
}

export type PreviewResult =
  | { ok: true; story: string; hookLead: string }
  | { ok: false; error: "not_found" | "not_available" | "failed" };

/**
 * 첫 풀이(무료): 펼친 세 장의 이야기 + 엎어 둔 '그 사람의 마음' 카드로 이어지는 문장의 앞부분.
 * 처음 한 번만 작은 모델로 만들고 저장한다. 전체 hook은 브라우저로 보내지 않는다.
 */
export async function getOrMakePreview(id: string, token: string | null): Promise<PreviewResult> {
  const r = await load(id, token);
  if (!r) return { ok: false, error: "not_found" };
  const cards = DrawnCardsSchema.parse(r.cards);
  if (r.is_paid || cards.length < 5) return { ok: false, error: "not_available" };

  const probe = await db().from("tarot_readings").select("preview").eq("id", id).maybeSingle();
  if (probe.error) return { ok: false, error: "not_available" };   // 0010 마이그레이션 전: 예전 결제 안내로
  const saved = TarotPreviewOutput.safeParse(probe.data?.preview);
  if (saved.success) return { ok: true, story: saved.data.story, hookLead: hookLead(saved.data.hook) };

  try {
    const model = process.env.OPENAI_SUMMARY_MODEL || SUMMARY_MODEL_DEFAULT;
    const { output, meta } = await generateTarotPreview(
      { kind: r.kind, situation: r.situation, question: r.question, cards, context: ctxOf(r) }, serverCaller(), model,
    );
    // 동시에 두 번 만들어졌으면 먼저 저장된 것을 쓴다
    const { data: saved2 } = await db().from("tarot_readings").update({ preview: output }).eq("id", id).is("preview", null).select("id");
    if (!saved2?.length) {
      const again = await readPreview(id);
      if (again) return { ok: true, story: again.story, hookLead: hookLead(again.hook) };
    }
    console.info("[tarot] preview ready", { id, attempts: meta.attempts, failures: meta.failures });
    return { ok: true, story: output.story, hookLead: hookLead(output.hook) };
  } catch (e) {
    console.error("[tarot] preview failed", { id, reason: e instanceof AnalysisFailedError ? e.message : (e as Error)?.name });
    return { ok: false, error: "failed" };
  }
}

export type DeepResult = { ok: true; view: TarotView } | { ok: false; error: "not_found" | "not_paid" | "busy" | "failed" };

/** 결제된 뒤 깊은 풀이 만들기 (한 번만). 진행 중이 오래 멈춰 있으면 다시 잡는다 */
export async function makeDeepReading(id: string, token: string | null): Promise<DeepResult> {
  const r = await load(id, token);
  if (!r) return { ok: false, error: "not_found" };
  if (!unlocked(r)) return { ok: false, error: "not_paid" };
  if (r.status === "ready" && r.ai_reading) return { ok: true, view: toView(r) };

  const stale = new Date(Date.now() - GENERATING_STUCK_MS).toISOString();
  let claim = db().from("tarot_readings")
    .update({ status: "generating", generating_since: new Date().toISOString() })
    .eq("id", id);
  if (!TAROT_FREE) claim = claim.eq("is_paid", true);
  const { data: claimed, error } = await claim
    .or(`status.in.(drawn,failed),and(status.eq.generating,generating_since.lt."${stale}")`)
    .select("id");
  if (error) throw new Error(`tarot claim failed: ${error.code}`);
  if (!claimed?.length) return { ok: false, error: "busy" };

  try {
    // 결제한 풀이는 상세 리포트와 같은 큰 모델, 무료 풀이는 작은 모델
    const model = tarotModel(r.is_paid);
    const preview = await readPreview(id);
    const { output, meta } = await generateTarotDeep(
      { kind: r.kind, situation: r.situation, question: r.question, cards: DrawnCardsSchema.parse(r.cards), context: ctxOf(r), preview },
      serverCaller(), model,
    );
    const { error: uErr } = await db().from("tarot_readings")
      .update({ status: "ready", ai_reading: output, question: null }).eq("id", id);
    if (uErr) throw new Error(`tarot save failed: ${uErr.code}`);
    console.info("[tarot] deep ready", { id, attempts: meta.attempts, failures: meta.failures });
    return { ok: true, view: { ...toView(r), status: "ready", deep: output, hasQuestion: false } };
  } catch (e) {
    await db().from("tarot_readings").update({ status: "failed" }).eq("id", id);
    console.error("[tarot] deep failed", { id, reason: e instanceof AnalysisFailedError ? e.message : (e as Error)?.name });
    return { ok: false, error: "failed" };
  }
}

/** 덱에 남은 카드에서 보충 카드 한 장 (펼친 카드·앞선 보충 카드는 빼고) */
export function drawClarifier(used: number[], rand: (max: number) => number = randomInt): DrawnCard {
  const left = Array.from({ length: DECK_SIZE }, (_, i) => i).filter((n) => !used.includes(n));
  return { n: left[rand(left.length)], reversed: rand(3) === 0 };
}

export type FollowupResult =
  | { ok: true; followup: TarotFollowup; remaining: number; safetyFlag: boolean }
  | { ok: false; error: "not_found" | "not_ready" | "done" | "failed" };

/** 이어서 묻기 (결제 + 깊은 풀이 뒤, 다섯 번까지). 질문은 가린 것만 받고, 기록은 깊은 풀이 칸에 함께 둔다(30일 뒤 함께 삭제) */
export async function askFollowup(id: string, token: string | null, question: string, clientSafetyFlag: boolean): Promise<FollowupResult> {
  const r = await load(id, token);
  if (!r) return { ok: false, error: "not_found" };
  if (!unlocked(r) || !r.ai_reading) return { ok: false, error: "not_ready" };
  const deep = r.ai_reading;
  const prev = deep.followups ?? [];
  if (prev.length >= FOLLOWUP_LIMIT) return { ok: false, error: "done" };

  const cards = DrawnCardsSchema.parse(r.cards);
  const clarifier = drawClarifier([...cards.map((c) => c.n), ...prev.map((p) => p.card.n)]);
  const isLast = prev.length + 1 >= FOLLOWUP_LIMIT;
  const readingSummary = isDeepV2(deep)
    ? `풀이 요약: ${deep.headline} ${deep.answer}${deep.theirHeart ? ` 그 사람의 마음: ${deep.theirHeart}` : ""}`
    : `풀이 요약: ${deep.headline} ${deep.answer}`;
  const safety = clientSafetyFlag || detectSelfHarm([question]);

  try {
    const model = tarotModel(r.is_paid);
    const { output, meta } = await generateTarotFollowup({
      kind: r.kind, situation: r.situation, cards, readingSummary,
      previous: prev.map((p) => ({ question: p.question, card: p.card, answer: p.answer })),
      question, clarifier, isLast, verdict: computeVerdict(cards, r.kind, r.situation), context: ctxOf(r),
    }, serverCaller(), model);
    const followup: TarotFollowup = { ...output, question, card: clarifier };
    const { error } = await db().from("tarot_readings")
      .update({ ai_reading: { ...deep, followups: [...prev, followup] }, ...(safety ? { safety_flag: true } : {}) })
      .eq("id", id);
    if (error) throw new Error(`followup save failed: ${error.code}`);
    console.info("[tarot] followup", { id, n: prev.length + 1, attempts: meta.attempts, failures: meta.failures });
    return { ok: true, followup, remaining: FOLLOWUP_LIMIT - prev.length - 1, safetyFlag: safety || r.safety_flag };
  } catch (e) {
    console.error("[tarot] followup failed", { id, reason: e instanceof AnalysisFailedError ? e.message : (e as Error)?.name });
    return { ok: false, error: "failed" };
  }
}
