"use client";

import { track } from "@/lib/track";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AlertCircle, Upload } from "lucide-react";
import { PageShell } from "@/components/page-shell";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { localAnalysis, useLocalAnalysis } from "@/lib/local-analysis";
import { UploadGuide } from "@/components/analyze/email-guide";
import { cn } from "@/lib/utils";


export default function UploadPage() {
  const router = useRouter();
  const s = useLocalAnalysis();
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  // 컴퓨터인지 (화면 폭이 아니라 기기로 본다 — 가로로 돌린 휴대폰도 휴대폰). iPadOS는 Mac처럼 보여서 터치로 가른다
  const [desktop, setDesktop] = useState<boolean | null>(null);
  useEffect(() => {
    const ua = navigator.userAgent;
    const mobile = /iPhone|iPad|iPod|Android|Mobile/i.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
    setDesktop(!mobile);
  }, []);

  useEffect(() => {
    if (!localAnalysis.hasConsent()) router.replace("/analyze");
    else track("upload_view");
  }, [router]);

  useEffect(() => {
    if (s.status === "parsed" && s.id) router.push(`/analyze/${s.id}/select`);
  }, [s.status, s.id, router]);

  // 여러 개를 고르면(아이폰에서 나뉜 .txt 조각들) 모두 합쳐 읽는다
  const pick = (list: FileList | null | undefined) => {
    const files = list ? Array.from(list) : [];
    if (files.length) localAnalysis.parseFile(files[0], "upload", files.slice(1));
  };
  const parsing = s.status === "parsing";
  const ratio = s.progress ? (s.progress.phase === "read" ? 0.05 : 0.05 + s.progress.ratio * 0.95) : 0;

  return (
    <PageShell step="2 / 3">
      <div className="flex flex-col gap-1 pt-2">
        <h1 className="font-serif text-[28px] leading-snug">대화 파일을 올려 주세요</h1>
        <p className="text-sm text-muted-foreground">파일은 이 기기 안에서만 읽고, 서버로 보내지 않아요.</p>
      </div>

      <button
        type="button"
        disabled={parsing}
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => { e.preventDefault(); setDragging(false); pick(e.dataTransfer.files); }}
        className={cn(
          "flex flex-col items-center gap-3 rounded-xl border border-dashed border-foreground/25 bg-card px-6 py-10 text-center transition-colors",
          dragging ? "border-foreground/50 bg-muted" : "",
        )}
      >
        <span className="flex size-12 items-center justify-center rounded-full bg-secondary">
          <Upload className="size-6 text-muted-foreground" aria-hidden />
        </span>
        <span className="font-medium">{parsing ? "읽는 중이에요…" : "파일 선택하기"}</span>
        <span className="text-xs text-muted-foreground">.txt · .csv · .zip (여러 개를 함께 골라도 돼요 · 길면 최근 대화 위주로 읽어요)</span>
      </button>
      <input
        ref={inputRef}
        type="file"
        accept=".txt,.csv,.zip,text/plain,text/csv,application/zip"
        multiple
        className="sr-only"
        onChange={(e) => { pick(e.target.files); e.target.value = ""; }}
      />

      {parsing && (
        <div className="flex flex-col gap-2" aria-live="polite">
          <Progress value={ratio * 100} />
          <p className="text-xs text-muted-foreground">
            {s.progress?.phase === "read" ? "파일을 여는 중" : `대화를 정리하는 중 ${Math.round(ratio * 100)}%`}
          </p>
        </div>
      )}

      {s.status === "error" && s.error && (
        <Alert variant="destructive">
          <AlertCircle aria-hidden />
          <AlertTitle>파일을 읽지 못했어요</AlertTitle>
          <AlertDescription>{s.error}</AlertDescription>
        </Alert>
      )}

      {/* 휴대폰: 아이폰 사진 가이드 + PC 안내 / 컴퓨터: 아이폰 가이드 없이 PC·Mac 안내만 (판별 전에는 그리지 않는다) */}
      {desktop === false && <UploadGuide />}
      {desktop !== null && (
        <section className="flex flex-col gap-2 rounded-xl bg-card p-5 ring-1 ring-border">
          <h2 className="text-[15px] font-medium">{desktop ? "PC·Mac 카톡에서 저장하는 방법" : "PC·Mac 카톡에서 내보냈다면"}</h2>
          <p className="text-sm text-muted-foreground">
            대화방 메뉴 → 대화 내보내기로 저장한 <b className="font-medium text-foreground">.csv</b> 파일을 그대로 올리면 돼요.
          </p>
          {desktop && (
            <p className="text-sm text-muted-foreground">
              휴대폰 카톡에만 있는 대화라면, 휴대폰에서 이 페이지를 열어 올리는 게 가장 쉬워요.
            </p>
          )}
        </section>
      )}

      <p className="text-center text-xs text-muted-foreground">
        올린 대화는 AI 학습에 쓰이지 않아요.
      </p>

      {parsing && (
        <Button variant="ghost" onClick={() => localAnalysis.reset()}>취소</Button>
      )}
    </PageShell>
  );
}
