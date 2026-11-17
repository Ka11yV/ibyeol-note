import { describe, expect, it } from "vitest";
import { detectInApp, externalOpenUrl } from "../src/lib/in-app-browser";

const UA = {
  kakaoIos: "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 KAKAOTALK 10.4.0",
  threadsIos: "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Barcelona 289.0.0.77.109",
  instaAndroid: "Mozilla/5.0 (Linux; Android 14; SM-S911N Build/UP1A; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/120.0 Mobile Safari/537.36 Instagram 309.0.0.40.113 Android",
  safari: "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1",
  chromeAndroid: "Mozilla/5.0 (Linux; Android 14; SM-S911N) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Mobile Safari/537.36",
};

describe("앱 안 브라우저", () => {
  it("알아본다", () => {
    expect(detectInApp(UA.kakaoIos)?.app).toBe("kakao");
    expect(detectInApp(UA.threadsIos)?.app).toBe("threads");
    expect(detectInApp(UA.instaAndroid)).toEqual({ app: "instagram", android: true });
  });
  it("일반 브라우저는 건드리지 않는다", () => {
    expect(detectInApp(UA.safari)).toBeNull();
    expect(detectInApp(UA.chromeAndroid)).toBeNull();
  });
  it("열 방법: 카톡·안드로이드는 바로, iOS 스레드는 복사 안내", () => {
    const href = "https://ibyeolnote.com/tarot/r/abc?t=tok";
    expect(externalOpenUrl(detectInApp(UA.kakaoIos)!, href)).toBe(`kakaotalk://web/openExternal?url=${encodeURIComponent(href)}`);
    expect(externalOpenUrl(detectInApp(UA.instaAndroid)!, href)).toMatch(/^intent:\/\/ibyeolnote\.com\/tarot\/r\/abc\?t=tok#Intent;scheme=https;/);
    expect(externalOpenUrl(detectInApp(UA.threadsIos)!, href)).toBeNull();
  });
});
