"use client";

import { track } from "@/lib/track";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { FileText, Mail } from "lucide-react";
import { PageShell } from "@/components/page-shell";
import { PrivacyPoints } from "@/components/analyze/privacy-points";
import { SampleTour } from "@/components/analyze/sample-tour";
import { RecentList } from "@/components/result/recent-list";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { localAnalysis, useLocalAnalysis } from "@/lib/local-analysis";
import { cn } from "@/lib/utils";

type Method = "upload" | "email";

/** 메일 수신(Cloudflare Email Routing + Worker) 설정을 마친 뒤에만 켠다 */
const INBOX_ENABLED = process.env.NEXT_PUBLIC_INBOX_ENABLED === "true";

export default function AnalyzePage() {
  const router = useRouter();
  const { consented, resume } = useLocalAnalysis();
  // 처음 온 사람에게는 파일을 받기 전에 예시 리포트부터 (이 탭에서 이미 봤거나, 결제 후 다시 올리는 경우는 건너뜀)
  const [tour, setTour] = useState<boolean | null>(null);
  const [tourStart, setTourStart] = useState(0);
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    let seen = false;
    try { seen = sessionStorage.getItem("ib:tour") === "1"; } catch { /* 저장소 차단 */ }
    // ?step=2 처럼 특정 장부터 열 수 있다 (안내 링크용). 주소로 들어오면 이미 봤어도 보여 준다
    const step = Number(q.get("step"));
    if (step >= 1 && step <= 3) { setTourStart(step - 1); setTour(true); return; }
    // 이 탭에서 미리 보기를 실제로 본 적이 있을 때만 건너뛴다 (동의만 해 둔 탭에서도 처음이면 보여 준다)
    setTour(!(seen || q.get("resume") || q.get("tour") === "0"));
  }, []);
  const endTour = () => {
    try { sessionStorage.setItem("ib:tour", "1"); } catch { /* 무시 */ }
    setTour(false);
    window.scrollTo({ top: 0 });
  };

  // /analyze?resume={id}&t={token}: 결제 후 이 기기에 대화가 없어 파일을 다시 올리는 경우
  useEffect(() => { track("analyze_view"); }, []);
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const id = q.get("resume"), t = q.get("t");
    if (id && t) localAnalysis.setResume({ id, token: t });
  }, []);
  // 기본은 파일 올리기. 메일 방식은 주소만 받고 메일을 보내지 않는 경우가 많았다(2026-11: 주소 15번 중 3번 도착)
  const [method, setMethod] = useState<Method>("upload");
  const [agree, setAgree] = useState(consented);

  const options: { key: Method; icon: typeof FileText; title: string; desc: string; disabled?: boolean; recommended?: boolean }[] = [
    { key: "upload", icon: FileText, title: "파일로 올리기", desc: "카톡에서 내보낸 .txt · .csv · .zip 파일을 선택해요.", recommended: true },
    { key: "email", icon: Mail, title: "카톡에서 메일로 보내기", desc: "일회용 주소로 보내요. 휴대폰에서 파일을 찾기 어려울 때 써요.", disabled: !INBOX_ENABLED },
  ];

  if (tour === null) return <PageShell step="1 / 3"><div className="min-h-[60vh]" /></PageShell>;
  if (tour) return <PageShell step="미리 보기"><SampleTour onDone={endTour} start={tourStart} /></PageShell>;

  return (
    <PageShell step="1 / 3">
      <div className="flex flex-col gap-1 pt-2">
        <h1 className="font-serif text-[28px] leading-snug">대화를 어떻게 가져올까요?</h1>
        <p className="text-sm text-muted-foreground">편한 방법을 골라 주세요.</p>
      </div>

      {resume && (
        <p role="status" className="rounded-xl bg-muted/70 p-4 text-[15px] leading-7">
          결제는 완료됐어요. 이 기기에 대화가 남아 있지 않아서, 같은 대화 파일을 한 번 더 올려 주시면 바로 상세 분석을 시작할게요.
        </p>
      )}

      <div role="radiogroup" aria-label="가져오는 방법" className="flex flex-col gap-3">
        {options.map(({ key, icon: Icon, title, desc, disabled, recommended }) => (
          <button
            key={key}
            type="button"
            role="radio"
            aria-checked={method === key}
            disabled={disabled}
            onClick={() => setMethod(key)}
            className={cn(
              "flex gap-4 rounded-xl border bg-card p-4 text-left transition-colors",
              method === key ? "border-foreground/40 bg-muted/60" : "border-border",
              disabled && "cursor-not-allowed opacity-60",
            )}
          >
            <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-secondary">
              <Icon className="size-5 text-muted-foreground" aria-hidden />
            </span>
            <span className="flex flex-col gap-1">
              <span className="flex items-center gap-2 font-medium">
                {title}
                {disabled && <Badge variant="secondary">준비 중</Badge>}
                {recommended && (
                  <span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">추천</span>
                )}
              </span>
              <span className="text-sm text-muted-foreground">{desc}</span>
            </span>
          </button>
        ))}
      </div>

      <PrivacyPoints />

      {/* Base UI 체크박스는 htmlFor로 연결되지 않아 label로 감싸 문구 전체를 눌러도 체크되게 한다 */}
      <label className="flex cursor-pointer items-start gap-3 rounded-xl border bg-card p-4">
        <Checkbox checked={agree} onCheckedChange={(v) => setAgree(v === true)} className="mt-0.5" />
        <span className="text-sm leading-relaxed">
          대화 상대의 개인정보가 포함되며, 분석 목적 외에는 사용하지 않고 원문은 저장하지 않음에 동의합니다.
          분석을 위해 가린 대화 일부가 국외(OpenAI, 미국)로 전송돼요.{" "}
          <Link href="/privacy" target="_blank" className="underline underline-offset-4" onClick={(e) => e.stopPropagation()}>개인정보처리방침</Link>
        </span>
      </label>

      <Button
        size="lg"
        className="h-12 rounded-full text-base"
        disabled={!agree}
        onClick={() => {
          localAnalysis.setConsent(true);
          track("method_next", method);
          router.push(method === "upload" ? "/analyze/upload" : "/analyze/email");
        }}
      >
        다음
      </Button>

      <RecentList />
    </PageShell>
  );
}
