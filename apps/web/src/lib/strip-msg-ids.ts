/**
 * 리포트 문장 속 메시지 번호(m117, (m113, m117) 등)를 지운다.
 * 번호는 AI가 근거를 가리키려고 쓰는 내부 표시라 사용자는 뜻을 모른다.
 * 근거 번호를 담는 칸(messageIds, quoteId, hookRefs …)은 그대로 둔다 — 화면이 그 번호로 말풍선을 붙인다.
 */
const ID = String.raw`m\d{1,6}`;
const LIST = String.raw`${ID}(?:\s*(?:[,·、/~\-–]|와|과|및)\s*(?:${ID}|\d{1,6}))*`;
// (m12), [m12, m15], （m3~m7번）
const PAREN = new RegExp(String.raw`\s*[(\[（]\s*(?:메시지\s*)?${LIST}\s*(?:번)?\s*(?:메시지)?\s*[)\]）]`, "g");
// 본문에 그냥 쓴 번호: "m117번 메시지에서", "m12·m15처럼" → "그 말에서", "그 말처럼" (뒤 조사는 받침에 맞춘다)
const BARE = new RegExp(String.raw`(?<![A-Za-z0-9])(?:메시지\s*)?${LIST}\s*(?:번)?(?:\s*메시지)?(?![A-Za-z0-9])(는|가|를|와|로|랑|야)?`, "g");
const AFTER_BATCHIM: Record<string, string> = { 는: "은", 가: "이", 를: "을", 와: "과", 로: "으로", 랑: "이랑", 야: "이야" };

export function stripMsgIdsText(s: string): string {
  if (!/(?<![A-Za-z0-9])m\d/.test(s)) return s;
  return s
    .replace(PAREN, "")
    .replace(BARE, (_m, josa?: string) => `그 말${josa ? AFTER_BATCHIM[josa] : ""}`)
    .replace(/[ \t]{2,}/g, " ")
    .replace(/\s+([.,!?。)])/g, "$1")
    .replace(/\(\s*\)/g, "")
    .trim();
}

// 근거 번호 칸, 그리고 실제 대화 원문(quote) 칸은 건드리지 않는다
const KEEP = /(^id$|Ids?$|Refs?$|^quoteId$|^quotes?$)/;

export function stripMsgIds<T>(v: T, key = ""): T {
  if (KEEP.test(key)) return v;
  if (typeof v === "string") return stripMsgIdsText(v) as T;
  if (Array.isArray(v)) return v.map((x) => stripMsgIds(x, key)) as T;
  if (v && typeof v === "object") {
    const out: Record<string, unknown> = {};
    for (const [k, x] of Object.entries(v as Record<string, unknown>)) out[k] = stripMsgIds(x, k);
    return out as T;
  }
  return v;
}
