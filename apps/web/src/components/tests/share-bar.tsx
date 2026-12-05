"use client";
/** 결과 공유: 링크 복사(휴대폰은 공유 시트), 스레드에 올리기, 결과 카드 이미지 저장 */
import { useState } from "react";
import { Download, Link2 } from "lucide-react";
import { track } from "@/lib/track";

export function ShareBar({ url, text, image, fileName }: { url: string; text: string; image: string; fileName: string }) {
  const [copied, setCopied] = useState(false);
  async function share() {
    track("test_share", "link");
    try {
      if (navigator.share && /Mobi|Android|iPhone/i.test(navigator.userAgent)) { await navigator.share({ title: text, text, url }); return; }
      await navigator.clipboard.writeText(`${text} ${url}`);
      setCopied(true); setTimeout(() => setCopied(false), 1800);
    } catch { /* 공유 취소 */ }
  }
  const threads = `https://www.threads.net/intent/post?text=${encodeURIComponent(`${text}\n${url}`)}`;
  return (
    <div className="grid grid-cols-3 gap-2">
      <button type="button" onClick={share} className="flex h-12 items-center justify-center gap-1.5 rounded-xl bg-card text-[14px] ring-1 ring-border hover:bg-muted">
        <Link2 className="size-4" aria-hidden />{copied ? "복사했어요" : "링크 공유"}
      </button>
      <a href={threads} target="_blank" rel="noreferrer" onClick={() => track("test_share", "threads")}
        className="flex h-12 items-center justify-center rounded-xl bg-card text-[14px] ring-1 ring-border hover:bg-muted">스레드에 올리기</a>
      <a href={image} download={fileName} onClick={() => track("test_share", "image")}
        className="flex h-12 items-center justify-center gap-1.5 rounded-xl bg-card text-[14px] ring-1 ring-border hover:bg-muted">
        <Download className="size-4" aria-hidden />카드 저장
      </a>
    </div>
  );
}
