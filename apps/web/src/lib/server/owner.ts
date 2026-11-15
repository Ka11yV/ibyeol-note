import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";

/**
 * 운영자 예외: 서버 설정 OWNER_BYPASS_SECRET(32자 이상)을 /owner 에서 한 번 입력하면, 그 브라우저에 서명된 쿠키를 남긴다.
 * 쿠키가 있는 요청은 하루 분석·타로 횟수 제한을 받지 않는다(테스트용). 비밀값이 없으면 기능 자체가 꺼진다.
 */
export const OWNER_COOKIE = "ib_owner";

function secret(): string | null {
  const s = process.env.OWNER_BYPASS_SECRET?.trim();
  return s && s.length >= 32 ? s : null;
}

const eq = (a: string, b: string) => {
  const x = Buffer.from(a), y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
};

/** 쿠키에 넣는 값: 비밀값으로 만든 서명 (비밀값 자체는 브라우저에 남기지 않는다) */
export function ownerCookieValue(): string | null {
  const s = secret();
  return s ? createHmac("sha256", s).update("ibyeolnote-owner-v1").digest("hex") : null;
}

export function verifyOwnerCode(code: string): boolean {
  const s = secret();
  return !!s && eq(code.trim(), s);
}

export function isOwnerRequest(cookieValue: string | undefined): boolean {
  const v = ownerCookieValue();
  return !!v && !!cookieValue && eq(cookieValue, v);
}
