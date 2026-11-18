"use client";

import { scrollToTopOf } from "@/lib/scroll";
import Link from "next/link";
import { use, useEffect, useRef } from "react";
import { AlertTriangle, Check, Loader2, Lock } from "lucide-react";
import { PageShell } from "@/components/page-shell";
import { ContextForm } from "@/components/analyze/context-form";
import { StatsView } from "@/components/analyze/stats-view";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { buttonVariants } from "@/components/ui/button";
import { formatDate } from "@/lib/format";
import { localAnalysis, useLocalAnalysis } from "@/lib/local-analysis";
import { cn } from "@/lib/utils";

export default function SelectPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const s = useLocalAnalysis();
  const statsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (s.status === "selected") scrollToTopOf(statsRef.current);
  }, [s.status]);

  // 원문을 어디에도 저장하지 않으므로, 새로고침하거나 다른 ID로 오면 다시 올려야 한다
  if (s.id !== id || !s.parsed) {
    return (
      <PageShell>
        <div className="flex flex-col items-center gap-4 pt-16 text-center">
          <Lock className="size-8 text-muted-foreground" aria-hidden />
          <h1 className="font-serif text-[28px] leading-snug">대화를 다시 올려 주세요</h1>
          <p className="text-sm text-muted-foreground">
            원문을 저장하지 않기 때문에, 새로고침하면 올린 대화가 지워져요.
          </p>
          <Link href="/analyze/upload" className={buttonVariants({ size: "lg", className: "h-11 rounded-full px-6 text-[15px]" })}>다시 올리기</Link>
        </div>
      </PageShell>
    );
  }

  const { parsed } = s;

  return (
    <PageShell step="3 / 3">
      <div className="flex flex-col gap-1 pt-2">
        <h1 className="font-serif text-[28px] leading-snug">어느 쪽이 나인가요?</h1>
        <p className="text-sm text-muted-foreground">
          {formatDate(parsed.range.start)} ~ {formatDate(parsed.range.end)} · 메시지 {parsed.messageCount.toLocaleString()}개
        </p>
      </div>

      {parsed.partialSavedAt && (
        <Alert variant="destructive">
          <AlertTriangle aria-hidden />
          <AlertTitle>대화의 일부만 올라온 것 같아요</AlertTitle>
          <AlertDescription className="flex flex-col gap-2">
            <span>
              파일을 저장한 날은 {formatDate(parsed.partialSavedAt)}인데, 대화는 {formatDate(parsed.range.end)}에서 끝나요.
              긴 대화는 카톡이 여러 파일로 나눠 저장해요. zip 파일을 통째로 올리거나, 압축이 풀린 폴더의 .txt 파일을 모두 함께 골라 주세요.
            </span>
            <Link href="/analyze/upload" className="w-fit font-medium underline underline-offset-4">파일 다시 고르기</Link>
          </AlertDescription>
        </Alert>
      )}

      {!parsed.partialSavedAt && (parsed.diag?.oddLines ?? 0) >= 20 && (
        <Alert variant="destructive">
          <AlertTriangle aria-hidden />
          <AlertTitle>일부 메시지를 읽지 못했어요</AlertTitle>
          <AlertDescription>
            대화 중간에 날짜 형식이 다른 부분이 있어요(휴대폰 언어 설정을 바꿨던 기간 등). 그 부분은 빠지고 {formatDate(parsed.range.start)} ~ {formatDate(parsed.range.end)} 대화로 분석해요.
            빠르게 고쳐 둘게요. 지금 이대로 진행해도 괜찮아요.
          </AlertDescription>
        </Alert>
      )}

      {parsed.truncated && (
        <Alert>
          <AlertTriangle aria-hidden />
          <AlertTitle>대화가 길어서 최근 부분부터 읽었어요</AlertTitle>
          <AlertDescription>
            {formatDate(parsed.range.start)}부터의 대화로 분석해요. 두 사람의 지금 흐름을 보기에는 최근 대화가 가장 중요해요.
          </AlertDescription>
        </Alert>
      )}

      {parsed.quality.warning && (
        <Alert>
          <AlertTriangle aria-hidden />
          <AlertTitle>일부 형식을 읽지 못했어요</AlertTitle>
          <AlertDescription>
            전체의 {Math.round(parsed.quality.unparsedRatio * 100)}%를 읽지 못해서 결과가 조금 부정확할 수 있어요.
            휴대폰 카톡에서 &apos;텍스트만&apos;으로 내보낸 파일인지 확인해 주세요.
          </AlertDescription>
        </Alert>
      )}

      <div role="radiogroup" aria-label="나 선택" className="flex flex-col gap-3">
        {parsed.participants.map((p) => {
          const active = s.me === p.name;
          return (
            <button
              key={p.name}
              type="button"
              role="radio"
              aria-checked={active}
              aria-label={`${p.name} (메시지 ${p.messageCount}개)`}
              disabled={s.status === "selecting"}
              onClick={() => localAnalysis.selectMe(p.name)}
              className={cn(
                "flex flex-col gap-3 rounded-xl border bg-card p-4 text-left transition-colors",
                active ? "border-foreground/40 bg-muted/60" : "border-border",
              )}
            >
              <span className="flex items-center justify-between">
                <span className="font-medium">{p.name}</span>
                <span className="flex items-center gap-2 text-xs text-muted-foreground">
                  메시지 {p.messageCount.toLocaleString()}개
                  {active && (s.status === "selecting"
                    ? <Loader2 className="size-4 animate-spin text-muted-foreground" aria-label="계산 중" />
                    : <Check className="size-4 text-muted-foreground" aria-label="선택됨" />)}
                </span>
              </span>
              {p.samples.length > 0 && (
                <span className="flex flex-col gap-1.5">
                  {p.samples.map((t, i) => (
                    <span key={i} className="w-fit max-w-full rounded-lg rounded-tl-sm bg-muted px-3 py-2 text-[15px] leading-6">
                      {t}
                    </span>
                  ))}
                </span>
              )}
            </button>
          );
        })}
      </div>
      <p className="text-center text-xs text-muted-foreground">
        이름은 이 화면에만 보여요. 분석에는 &apos;나&apos;와 &apos;상대&apos;로만 쓰여요.
      </p>

      {s.status === "error" && s.error && (
        <Alert variant="destructive">
          <AlertTriangle aria-hidden />
          <AlertDescription>{s.error}</AlertDescription>
        </Alert>
      )}

      {s.status === "selected" && s.selected && (
        <div ref={statsRef} className="flex scroll-mt-4 flex-col gap-4 pt-4">
          <div className="flex flex-col gap-1">
            <h2 className="font-serif text-[22px]">숫자로 본 두 사람</h2>
            <p className="text-sm text-muted-foreground">AI 없이 대화 기록만으로 계산했어요. 아직 아무것도 서버로 보내지 않았어요.</p>
          </div>
          <StatsView stats={s.selected.stats} />
          <ContextForm selected={s.selected} participantNames={parsed.participants.map((p) => p.name)} />
        </div>
      )}
    </PageShell>
  );
}
