"use client";
import { useEffect } from "react";
import { cleanCampaign, cleanSource, REF_COOKIE, REF_MAX_AGE } from "@/lib/ref-source";
import { track } from "@/lib/track";

/** 탭의 첫 페이지가 어느 쪽인지 (주소 그대로가 아니라 묶음 이름만) */
function landing(path: string): string {
  if (path === "/") return "home";
  const m = path.match(/^\/(analyze|tarot|guide|sample|r|checkout|privacy|terms|refund)/);
  if (!m) return "other";
  return m[1] === "r" ? "result" : m[1] === "tarot" && path.startsWith("/tarot/r/") ? "result" : ["privacy", "terms", "refund"].includes(m[1]) ? "policy" : m[1];
}

/**
 * 링크에 붙인 utm_source로 들어오면: 방문 한 번을 세고(경로 이름과 페이지만), 처음 들어온 경로를 30일 쿠키에 남긴다.
 * 쿠키는 이 사람이 나중에 만든 분석·타로가 어디서 왔는지만 셀 때 쓴다. IP·기기 정보는 남기지 않는다.
 */
export function RefCapture() {
  useEffect(() => {
    try {
      const q = new URLSearchParams(window.location.search);
      const source = cleanSource(q.get("utm_source"));
      const firstPage = () => {
        if (window.location.pathname.startsWith("/owner")) return;   // 운영자 화면은 세지 않는다
        // 탭마다 한 번: 이 방문이 어디로 들어왔는지 (쿠키를 먼저 남긴 뒤라 유입 경로가 함께 기록된다)
        try { if (sessionStorage.getItem("ib:visited")) return; sessionStorage.setItem("ib:visited", "1"); } catch { return; }
        track("visit", landing(window.location.pathname));
      };
      if (!source) { firstPage(); return; }
      const campaign = cleanCampaign(q.get("utm_campaign"));
      if (!document.cookie.split("; ").some((c) => c.startsWith(`${REF_COOKIE}=`))) {
        const v = encodeURIComponent(campaign ? `${source}/${campaign}` : source);
        document.cookie = `${REF_COOKIE}=${v}; Max-Age=${REF_MAX_AGE}; Path=/; SameSite=Lax; Secure`;
      }
      const body = JSON.stringify({ source, campaign, path: window.location.pathname.slice(0, 100) });
      if (!navigator.sendBeacon?.("/api/visit", new Blob([body], { type: "application/json" }))) {
        void fetch("/api/visit", { method: "POST", headers: { "Content-Type": "application/json" }, body, keepalive: true });
      }
      firstPage();
    } catch { /* 측정 실패는 무시 */ }
  }, []);
  return null;
}
