"use client";

import { useEffect } from "react";

const TOKEN = process.env.NEXT_PUBLIC_CF_BEACON_TOKEN;

/** 결과·결제 주소에는 열람용 토큰(?t=)이 붙는다. 이런 주소가 외부 통계로 넘어가지 않게 측정하지 않는다 */
const PRIVATE = [/^\/r\//, /^\/tarot\/r\//, /^\/checkout/, /^\/analyze\/.+/, /^\/owner/];

/**
 * Cloudflare Web Analytics (쿠키 없음). 사이트가 Cloudflare 프록시를 거치지 않아 스크립트로 잰다.
 * 처음 연 페이지만 센다(spa:false): 뒤이은 화면 이동 주소(토큰이 붙은 결과 주소 포함)는 보내지 않는다.
 */
export function CfBeacon() {
  useEffect(() => {
    if (!TOKEN || PRIVATE.some((r) => r.test(window.location.pathname))) return;
    if (document.querySelector("script[data-cf-beacon]")) return;
    const s = document.createElement("script");
    s.defer = true;
    s.src = "https://static.cloudflareinsights.com/beacon.min.js";
    s.setAttribute("data-cf-beacon", JSON.stringify({ token: TOKEN, spa: false }));
    document.body.appendChild(s);
  }, []);
  return null;
}
