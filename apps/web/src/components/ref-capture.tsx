"use client";
import { useEffect } from "react";
import { cleanCampaign, cleanSource, REF_COOKIE, REF_MAX_AGE } from "@/lib/ref-source";

/**
 * 링크에 붙인 utm_source로 들어오면: 방문 한 번을 세고(경로 이름과 페이지만), 처음 들어온 경로를 30일 쿠키에 남긴다.
 * 쿠키는 이 사람이 나중에 만든 분석·타로가 어디서 왔는지만 셀 때 쓴다. IP·기기 정보는 남기지 않는다.
 */
export function RefCapture() {
  useEffect(() => {
    try {
      const q = new URLSearchParams(window.location.search);
      const source = cleanSource(q.get("utm_source"));
      if (!source) return;
      const campaign = cleanCampaign(q.get("utm_campaign"));
      if (!document.cookie.split("; ").some((c) => c.startsWith(`${REF_COOKIE}=`))) {
        const v = encodeURIComponent(campaign ? `${source}/${campaign}` : source);
        document.cookie = `${REF_COOKIE}=${v}; Max-Age=${REF_MAX_AGE}; Path=/; SameSite=Lax; Secure`;
      }
      const body = JSON.stringify({ source, campaign, path: window.location.pathname.slice(0, 100) });
      if (!navigator.sendBeacon?.("/api/visit", new Blob([body], { type: "application/json" }))) {
        void fetch("/api/visit", { method: "POST", headers: { "Content-Type": "application/json" }, body, keepalive: true });
      }
    } catch { /* 측정 실패는 무시 */ }
  }, []);
  return null;
}
