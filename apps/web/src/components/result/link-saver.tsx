"use client";

import { useState } from "react";
import { Check, Copy, Link2 } from "lucide-react";
import { Button } from "@/components/ui/button";

/** "이 링크를 저장하세요" — 로그인이 없어서 링크가 유일한 열쇠다 (명세 3-1) */
export function LinkSaver({ emphasis = false }: { emphasis?: boolean }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    const url = window.location.href;
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      // 클립보드 API가 막힌 환경(일부 인앱 브라우저) 대비
      const ta = document.createElement("textarea");
      ta.value = url;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <section className={`flex flex-col gap-4 rounded-xl p-5 ring-1 ${emphasis ? "bg-card ring-foreground/20" : "bg-card ring-border"}`}>
      <div className="flex gap-3">
        <Link2 className="mt-0.5 size-5 shrink-0 text-muted-foreground" strokeWidth={1.5} aria-hidden />
        <div className="flex flex-col gap-1">
          <p className="font-serif text-lg">이 링크를 꼭 저장해 주세요</p>
          <p className="text-sm leading-6 text-muted-foreground">
            로그인 없이 운영해서, 이 링크가 있어야만 결과를 다시 볼 수 있어요. 링크를 가진 사람은 누구나 볼 수 있으니 조심히 보관해 주세요.
          </p>
        </div>
      </div>
      <Button variant="outline" className="h-11 rounded-lg text-[15px]" onClick={copy}>
        {copied ? <Check aria-hidden /> : <Copy aria-hidden />}
        {copied ? "복사했어요" : "링크 복사"}
      </Button>
    </section>
  );
}
