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
import { cn } from "@/lib/utils";

// 아이폰 카톡 내보내기 두 가지 (2026-11 실제 화면 확인):
//  - '텍스트 메시지만 보내기': 바로 메일 작성으로 이어짐 → 메일 방식에 맞음
//  - '모든 메시지 도큐먼트로 저장하기': 사진·동영상까지 든 큰 zip이 휴대폰에 저장됨 → 이 화면에서 올림.
//    zip은 조각으로 읽고 대화 글만 꺼내므로(readExportBlob) 수백 MB여도 괜찮다.
const IOS_STEPS = [
  "카톡 대화방 오른쪽 위 ☰ 메뉴 → 톱니바퀴(설정) → 대화 내용 내보내기",
  "'모든 메시지 도큐먼트로 저장하기'를 눌러요. 사진·동영상이 같이 담겨 파일이 커도 괜찮아요. 대화 글만 읽어요",
  "위의 '파일 선택하기'를 누르고, 파일 앱에 저장된 KakaoTalk zip 파일을 통째로 골라요. 압축이 풀린 폴더라면 안의 .txt 파일을 모두 골라요",
];

export default function UploadPage() {
  const router = useRouter();
  const s = useLocalAnalysis();
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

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

      <section className="flex flex-col gap-3 rounded-xl bg-card p-5 ring-1 ring-border">
        <h2 className="text-[15px] font-medium">아이폰에서 내보내는 방법</h2>
        <ol className="flex flex-col gap-2 text-sm text-secondary-foreground">
          {IOS_STEPS.map((t, i) => (
            <li key={t} className="flex gap-3">
              <span className="flex size-5 shrink-0 items-center justify-center rounded-full text-xs font-medium text-muted-foreground tabular-nums ring-1 ring-foreground/20">
                {i + 1}
              </span>
              <span>{t}</span>
            </li>
          ))}
        </ol>
      </section>

      <section className="flex flex-col gap-2 rounded-xl bg-card p-5 ring-1 ring-border">
        <h2 className="text-[15px] font-medium">PC·Mac 카톡에서 내보냈다면</h2>
        <p className="text-sm text-muted-foreground">
          대화방 메뉴 → 대화 내보내기로 저장한 <b className="font-medium text-foreground">.csv</b> 파일을 그대로 올리면 돼요.
        </p>
      </section>

      <p className="text-center text-xs text-muted-foreground">
        올린 대화는 AI 학습에 쓰이지 않아요.
      </p>

      {parsing && (
        <Button variant="ghost" onClick={() => localAnalysis.reset()}>취소</Button>
      )}
    </PageShell>
  );
}
