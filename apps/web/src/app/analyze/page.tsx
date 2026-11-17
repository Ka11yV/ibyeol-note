"use client";

import { track } from "@/lib/track";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { FileText, Mail } from "lucide-react";
import { PageShell } from "@/components/page-shell";
import { PrivacyPoints } from "@/components/analyze/privacy-points";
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

  // /analyze?resume={id}&t={token}: 결제 후 이 기기에 대화가 없어 파일을 다시 올리는 경우
  useEffect(() => { track("analyze_view"); }, []);
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const id = q.get("resume"), t = q.get("t");
    if (id && t) localAnalysis.setResume({ id, token: t });
  }, []);
  // 메일로 보내기를 쓸 수 있으면 기본으로 고른다 (파일을 찾을 필요가 없어 휴대폰에서 더 쉽다)
  const [method, setMethod] = useState<Method>(INBOX_ENABLED ? "email" : "upload");
  const [agree, setAgree] = useState(consented);

  const options: { key: Method; icon: typeof FileText; title: string; desc: string; disabled?: boolean; recommended?: boolean }[] = [
    { key: "email", icon: Mail, title: "카톡에서 메일로 보내기", desc: "일회용 주소로 바로 보내요. 파일을 찾을 필요가 없어요.", disabled: !INBOX_ENABLED, recommended: INBOX_ENABLED },
    { key: "upload", icon: FileText, title: "파일로 올리기", desc: "카톡에서 내보낸 .txt · .csv · .zip 파일을 선택해요." },
  ];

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
