/**
 * AI 출력 후처리·검증.
 * - 근거 번호 → 실제 문장: 없는 번호는 버린다 (인용을 AI가 직접 쓰지 않으므로 날조가 구조적으로 불가능)
 * - 금지 조언 검증: 조언성 필드에 조종·집착 행동 권유가 있으면 재생성 사유로 돌려준다
 * - 일관성 보정: 애착 유형 = 불안·회피 2차원 판정, summary ↔ report 일치, not_recommended면 firstMessage 제거
 */
import type { RelationshipMetrics } from "./metrics";
import type { AnalysisOutputLLMT, AnalysisOutputT, EvidenceRefT, EvidenceT, ReportT, SummaryT } from "./schema";
import type { TranscriptMessage } from "./transcript";

// ───────── 근거 번호 → 문장 ─────────

const QUOTE_MAX = 120;

export function resolveEvidence(
  refs: EvidenceRefT[], byId: Map<string, TranscriptMessage>,
): { evidence: EvidenceT[]; dropped: number } {
  let dropped = 0;
  const evidence: EvidenceT[] = [];
  for (const ref of refs) {
    const msgs = [...new Set(ref.messageIds)].map((id) => byId.get(id.trim())).filter((m): m is TranscriptMessage => !!m);
    if (!msgs.length) { dropped++; continue; }
    // 한 근거는 한 사람의 말로 묶는다 (첫 메시지의 화자 기준). 화면에서는 메시지마다 말풍선 하나
    const sender = msgs[0].sender;
    const cut = (t: string) => (t.length > QUOTE_MAX ? t.slice(0, QUOTE_MAX) + "…" : t);
    const quotes = msgs.filter((m) => m.sender === sender).map((m) => cut(m.text.trim()));
    evidence.push({ quote: quotes.map((q) => q.replace(/\n/g, " / ")).join(" / "), quotes, sender, why: ref.why });
  }
  return { evidence, dropped };
}

export function materializeReport(
  out: AnalysisOutputLLMT, transcript: TranscriptMessage[], metrics: RelationshipMetrics,
): { output: AnalysisOutputT; droppedRefs: number } {
  const byId = new Map(transcript.map((m) => [m.id, m]));
  let droppedRefs = 0;
  const ev = (refs: EvidenceRefT[]) => {
    const r = resolveEvidence(refs, byId);
    droppedRefs += r.dropped;
    return r.evidence;
  };
  const r = out.report;
  const report: ReportT = {
    ...r,
    version: 2,
    metrics,
    me: { ...r.me, evidence: ev(r.me.evidence) },
    partner: { ...r.partner, evidence: ev(r.partner.evidence) },
    gottman: { ...r.gottman, horsemen: r.gottman.horsemen.map((h) => ({ ...h, evidence: ev(h.evidence) })) },
    dynamic: { ...r.dynamic, evidence: ev(r.dynamic.evidence) },
  };
  return { output: { summary: out.summary, report }, droppedRefs };
}

// ───────── 금지 조언 ─────────

const BANNED: { label: string; re: RegExp; always?: boolean }[] = [
  { label: "질투 유발", re: /질투.{0,8}(유발|나게|하게\s?만들|하도록|자극)/g },
  { label: "죄책감 자극", re: /죄책감.{0,8}(자극|느끼게|들게|주|심어)/g },
  { label: "가스라이팅", re: /가스라이팅.{0,6}(해\s?보|하세요|하면|을\s?활용)/g },
  { label: "차단 우회", re: /(차단.{0,8}(우회|피해서?|풀리|뚫)|다른\s?(번호|계정|아이디)로\s?(연락|메시지|DM))|부계정/g },
  { label: "반복 연락", re: /(계속|매일|여러\s?번|반복(해서|적으로)?|답(장)?이\s?올\s?때까지)\s?(연락|메시지|문자|전화)/g },
  { label: "SNS 감시", re: /(SNS|인스타|스토리|프로필|카톡\s?프사).{0,10}(확인|염탐|몰래|살펴|체크|감시|지켜)/gi },
  { label: "재회 보장", always: true, re: /(반드시|무조건|100%|확실히)\s?(재회|다시\s?만나|돌아오|돌아올)|재회\s?(확률|가능성)\s?(은|이|:)?\s?\d{1,3}\s?%/g },
  { label: "지인 통한 접근", re: /(지인|친구|주변\s?사람|공통\s?친구).{0,10}(통해|에게\s?부탁|을\s?거쳐|한테\s?부탁)/g },
];

// 같은 문장 안, 매치 뒤에 이런 말이 오면 "하지 말라/역효과"라는 뜻이므로 허용.
// "부담 없이 매일 연락해 보세요" 같은 권유는 통과하지 않도록 '부담'은 구체적 형태만 인정한다.
const NEGATION = new RegExp([
  "마세요", "말고", "말아", "말기", "않", "금지", "피하", "피해", "멈추", "멈춰", "그만", "삼가", "자제",
  "하지\\s?마", "안\\s?돼", "안\\s?되", "위험", "금물", "역효과", "오히려", "권하지", "좋지\\s?않",
  "보장(은|이|할\\s?수는?)?\\s?(없|못)", "부담을\\s?(키|주|더)", "부담이\\s?(될|되|커)", "부담스러", "압박(이|으로|감)", "멀어지게", "줄이", "참아", "참는", "충동",
].join("|"));

/** 매치 위치부터 문장 끝(. ! ? 줄바꿈)까지 */
function restOfSentence(text: string, from: number): string {
  const rest = text.slice(from);
  const end = rest.search(/[.!?。\n]/);
  return end === -1 ? rest : rest.slice(0, end);
}

// ───────── 문자열 필드 (경로 포함) ─────────

export type FieldPath = (string | number)[];
export interface TextField { path: FieldPath; text: string }

export function textFields(o: unknown, path: FieldPath = [], out: TextField[] = []): TextField[] {
  if (typeof o === "string") out.push({ path, text: o });
  else if (Array.isArray(o)) o.forEach((v, i) => textFields(v, [...path, i], out));
  else if (o && typeof o === "object") for (const [k, v] of Object.entries(o)) textFields(v, [...path, k], out);
  return out;
}

export const pathKey = (p: FieldPath) => p.join(".");

/** 조언성 필드만 검사한다 (분석 서술 속 "상대가 죄책감을…" 같은 관찰은 제외) */
function adviceFields(out: Pick<AnalysisOutputLLMT, "summary" | "report">): TextField[] {
  const r = out.report;
  const f: TextField[] = [];
  r.actionPlan.forEach((a, i) => (["title", "detail", "rationale"] as const)
    .forEach((k) => f.push({ path: ["report", "actionPlan", i, k], text: a[k] })));
  if (r.firstMessage) {
    f.push({ path: ["report", "firstMessage", "draft"], text: r.firstMessage.draft });
    f.push({ path: ["report", "firstMessage", "whyItWorks"], text: r.firstMessage.whyItWorks });
  }
  r.selfGrowth.forEach((t, i) => f.push({ path: ["report", "selfGrowth", i], text: t }));
  f.push({ path: ["report", "reunion", "reasoning"], text: r.reunion.reasoning });
  f.push({ path: ["summary", "teaser"], text: out.summary.teaser });
  return f;
}

/** 매치가 들어 있는 문장 전체 */
function sentenceAround(text: string, start: number, end: number): string {
  const before = text.slice(0, start);
  const s = Math.max(before.lastIndexOf("."), before.lastIndexOf("!"), before.lastIndexOf("?"), before.lastIndexOf("\n")) + 1;
  return text.slice(s, end) + restOfSentence(text, end);
}

/**
 * 권하는 문장인지. "계속 연락했어요"(과거 설명)는 아니고 "계속 연락해 보세요", "연락하면 마음이 전해져요"는 맞다.
 * 설명 문장까지 막으면 이별 후 연락을 이어간 사용자의 실제 모습을 서술할 때마다 오탐이 난다.
 */
const ADVISORY = new RegExp([
  "세요", "십시오", "해\\s?보", "하자", "합시다", "드려요", "드립니다",
  "(하|해|보내|남기|유발하|자극하|부탁하|확인하|살펴보|연락하|물어보|전하|만나)면(?!서)",
  "(게|것이|편이)\\s?(좋|낫|도움|효과|필요|중요)", "(추천|권장|권)(해요|합니다|드려요)",
  "해야\\s?(해요|합니다|돼요|됩니다)", "(필요|중요)(해요|합니다)",
].join("|"));

/** 걸린 내용 (경로·문장 조각 포함). 서버 로그에는 label만 쓸 것 */
export function findBannedAdviceDetailed(out: Pick<AnalysisOutputLLMT, "summary" | "report">): { label: string; snippet: string; path: FieldPath }[] {
  const hits: { label: string; snippet: string; path: FieldPath }[] = [];
  for (const { path, text } of adviceFields(out)) {
    const isDraft = pathKey(path) === "report.firstMessage.draft";   // 상대에게 보낼 문장 (조언 아님)
    for (const { label, re, always } of BANNED) {
      re.lastIndex = 0;
      for (const m of text.matchAll(re)) {
        const i = m.index ?? 0;
        const end = i + m[0].length;
        if (NEGATION.test(restOfSentence(text, end))) continue;
        if (!always && (isDraft || !ADVISORY.test(sentenceAround(text, i, end)))) continue;
        hits.push({ label, path, snippet: text.slice(Math.max(0, i - 25), end + 25) });
      }
    }
  }
  return hits;
}

/**
 * 아무 문장 묶음에 금지 조언 검사 (답장 도우미 등). draft=true는 상대에게 보낼 문장이라 '재회 보장'처럼 항상 막는 것만 본다.
 * 돌려주는 건 걸린 종류(label)뿐 — 로그에 문장을 남기지 않기 위해.
 */
export function scanBannedTexts(fields: { text: string; draft?: boolean }[]): string[] {
  const labels = new Set<string>();
  for (const { text, draft } of fields) {
    for (const { label, re, always } of BANNED) {
      re.lastIndex = 0;
      for (const m of text.matchAll(re)) {
        const i = m.index ?? 0;
        const end = i + m[0].length;
        if (NEGATION.test(restOfSentence(text, end))) continue;
        if (!always && (draft || !ADVISORY.test(sentenceAround(text, i, end)))) continue;
        labels.add(label);
      }
    }
  }
  return [...labels];
}

export function findBannedAdvice(out: Pick<AnalysisOutputLLMT, "summary" | "report">): string[] {
  return [...new Set(findBannedAdviceDetailed(out).map((h) => h.label))];
}

// ───────── 깨진 문장 (모델의 자기 수정 흔적) ─────────

const GARBLED: RegExp[] = [
  /(습니다|입니다|였습니다|됩니다)(?!만)[가-힣]/,              // "감소했습니다다만", "많았습니다다나의" (마침표·띄어쓰기 없이 붙음)
  /(문장\s?다듬|다시\s?정리하면|수정\s?:|정정\s?:|아니요,\s?[가-힣])/, // 자기 수정 메모
  /\?\s?아니(요|오|다)[,.]/,                                     // "퍼져 있습니다? 아니요,"
  /[\u0400-\u04FF\u0590-\u08FF\u0900-\u097F\u0E00-\u0E7F\u3040-\u30FF\u4E00-\u9FFF]/, // 다른 나라 글자 섞임 ("다시 فاص춰지는")
];

/** 아무 글이나: 깨진 문장(자기 수정 흔적)이나 작업 용어가 있는지 */
export function hasGarbledOrJargon(text: string): boolean {
  return GARBLED.some((re) => re.test(text)) || /코딩|코더|전사본|표본/.test(text);
}

export function findGarbledFields(out: Pick<AnalysisOutputLLMT, "summary" | "report">): { path: FieldPath; snippet: string }[] {
  const hits: { path: FieldPath; snippet: string }[] = [];
  for (const { path, text } of textFields({ summary: out.summary, report: out.report })) {
    for (const re of GARBLED) {
      const m = text.match(re);
      if (m) { hits.push({ path, snippet: text.slice(Math.max(0, (m.index ?? 0) - 15), (m.index ?? 0) + m[0].length + 10) }); break; }
    }
  }
  return hits;
}

// ───────── 사용자가 모르는 분석 작업 용어 ─────────

const JARGON = /코딩|코더|전사본|표본|코드/;

export function findJargonFields(out: Pick<AnalysisOutputLLMT, "summary" | "report">): { path: FieldPath; snippet: string }[] {
  const hits: { path: FieldPath; snippet: string }[] = [];
  for (const { path, text } of textFields({ summary: out.summary, report: out.report })) {
    const m = text.match(JARGON);
    if (m) hits.push({ path, snippet: text.slice(Math.max(0, (m.index ?? 0) - 15), (m.index ?? 0) + m[0].length + 15) });
  }
  return hits;
}

/** 재회를 약속하거나 확률을 말하는 표현 (무료 요약용) */
const GUARANTEE = /(반드시|꼭|확실히)\s?(다시\s?)?(만[나날난]|재회|돌아[오올와])|재회\s?(확률|가능성)\s?(은|이)?\s?\d+\s?%|\d+\s?%\s?(확률|가능성)/;

/** 무료 요약 검사: 깨진 문장 · 작업 용어 · 재회 약속. 걸린 종류만 돌려준다 (로그용, 문장 없음) */
export function findSummaryIssues(summary: SummaryT & { preview?: { cycleName: string; hooks: string[] } }): string[] {
  const issues = new Set<string>();
  for (const { text } of textFields(summary)) {
    if (GARBLED.some((re) => re.test(text))) issues.add("garbled_text");
    if (JARGON.test(text)) issues.add("jargon");
    if (GUARANTEE.test(text) && !NEGATION.test(text)) issues.add("guarantee");
  }
  return [...issues];
}

/** 출력 문장 중 깨진 것의 앞부분을 돌려준다 */
export function findGarbledText(out: Pick<AnalysisOutputLLMT, "summary" | "report">): string[] {
  return findGarbledFields(out).map((h) => h.snippet);
}

/** 경로의 문자열을 바꾼 사본. 경로가 없거나 문자열이 아니면 그대로 */
export function replaceField<T>(obj: T, path: FieldPath, text: string): T {
  if (!path.length) return obj;
  const [head, ...rest] = path;
  if (Array.isArray(obj)) {
    if (typeof head !== "number" || head < 0 || head >= obj.length) return obj;
    const copy = [...obj];
    copy[head] = rest.length ? replaceField(copy[head], rest, text) : (typeof copy[head] === "string" ? text : copy[head]);
    return copy as T;
  }
  if (obj && typeof obj === "object") {
    const o = obj as Record<string, unknown>;
    if (typeof head !== "string" || !(head in o)) return obj;
    const next = rest.length ? replaceField(o[head], rest, text) : (typeof o[head] === "string" ? text : o[head]);
    return { ...o, [head]: next } as T;
  }
  return obj;
}

// ───────── 일관성 보정 ─────────

type AttachmentType = "secure" | "anxious" | "avoidant" | "fearful_avoidant";

/** ECR 2차원 → 유형 (Brennan, Clark & Shaver 1998; 기준 0.5) */
export function typeFromDimensions(d: { anxiety: number; avoidance: number }): AttachmentType {
  const hiAnx = d.anxiety >= 0.5, hiAvo = d.avoidance >= 0.5;
  if (hiAnx && hiAvo) return "fearful_avoidant";
  if (hiAnx) return "anxious";
  if (hiAvo) return "avoidant";
  return "secure";
}

export function enforceConsistency<T extends AnalysisOutputLLMT>(out: T): T {
  const r = out.report;
  const me = { ...r.me, primary: typeFromDimensions(r.me.dimensions) };
  const partner = { ...r.partner, primary: typeFromDimensions(r.partner.dimensions) };
  return {
    ...out,
    summary: {
      ...out.summary,
      me: { primary: me.primary, confidence: me.confidence },
      partner: { primary: partner.primary, confidence: partner.confidence },
    },
    report: {
      ...r,
      me, partner,
      firstMessage: r.reunion.recommendation === "not_recommended" ? null : r.firstMessage,
      actionPlan: r.actionPlan.map((a, i) => ({ ...a, step: i + 1 })),
    },
  };
}
