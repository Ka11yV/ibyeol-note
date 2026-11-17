/**
 * 앱 안 브라우저(스레드·인스타·카톡 등) 알아보기.
 * 이런 브라우저에서는 결제창·휴대폰 인증·카드사 앱 전환이 자주 실패해서, 결제 전에 기본 브라우저로 열도록 안내한다.
 */
export type InApp = { app: "kakao" | "threads" | "instagram" | "facebook" | "naver" | "line" | "other"; android: boolean };

export function detectInApp(ua: string): InApp | null {
  const android = /Android/i.test(ua);
  const app: InApp["app"] | null =
    /KAKAOTALK/i.test(ua) ? "kakao"
    : /Barcelona|Threads/i.test(ua) ? "threads"
    : /Instagram/i.test(ua) ? "instagram"
    : /FBAN|FBAV|FB_IAB/.test(ua) ? "facebook"
    : /NAVER\(inapp/i.test(ua) ? "naver"
    : /\bLine\//i.test(ua) ? "line"
    : /everytimeApp|DaumApps|; wv\)/i.test(ua) ? "other"
    : null;
  return app ? { app, android } : null;
}

export const IN_APP_NAME: Record<InApp["app"], string> = {
  kakao: "카카오톡", threads: "스레드", instagram: "인스타그램", facebook: "페이스북", naver: "네이버 앱", line: "라인", other: "앱",
};

/** 기본 브라우저로 바로 여는 주소. 바로 열 방법이 없으면(iOS의 인스타·스레드 등) null → 링크 복사로 안내 */
export function externalOpenUrl(inApp: InApp, href: string): string | null {
  if (inApp.app === "kakao") return `kakaotalk://web/openExternal?url=${encodeURIComponent(href)}`;
  if (inApp.android) {
    const u = new URL(href);
    return `intent://${u.host}${u.pathname}${u.search}#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url=${encodeURIComponent(href)};end`;
  }
  return null;
}
