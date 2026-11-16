/**
 * 유입 경로 (utm_source / utm_campaign). 브라우저와 서버가 함께 쓴다.
 * 쿠키 ib_src 에 "source" 또는 "source/campaign"으로 30일 둔다 (처음 들어온 경로 기준).
 */
export const REF_COOKIE = "ib_src";
export const REF_MAX_AGE = 30 * 24 * 3600;
const SRC = /^[a-z0-9_-]{1,40}$/;
const CMP = /^[a-z0-9_-]{1,60}$/;

export function cleanSource(v: string | null | undefined): string | null {
  const s = (v ?? "").trim().toLowerCase();
  return SRC.test(s) ? s : null;
}
export function cleanCampaign(v: string | null | undefined): string | null {
  const s = (v ?? "").trim().toLowerCase();
  return CMP.test(s) ? s : null;
}
/** 쿠키 값 → "source" 또는 "source/campaign" (형식이 틀리면 null) */
export function parseRefCookie(v: string | null | undefined): string | null {
  if (!v) return null;
  const [s, c] = decodeURIComponent(v).split("/");
  const src = cleanSource(s);
  if (!src) return null;
  const cmp = c ? cleanCampaign(c) : null;
  return cmp ? `${src}/${cmp}` : src;
}
