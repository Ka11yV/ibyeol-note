"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { Loader2 } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { clearPendingPayload, loadPendingPayload } from "@/lib/pending-payload";

type Stage = "starting" | "no_payload" | "error" | "failed";

/**
 * 결제 확인 뒤 상세 분석을 시작한다: 이 기기에 보관한 가린 대화를 서버로 보낸다.
 * - waiting: 들어오자마자 자동으로 시작
 * - failed: 지난 시도가 실패 → 다시 시도 버튼
 * 이 기기에 대화가 없으면(다른 기기, 24시간 지남, 저장소 차단) 같은 파일을 다시 올리는 길로 안내한다.
 */
export function ReportStarter({ id, token, state }: { id: string; token: string; state: "waiting" | "failed" }) {
  const router = useRouter();
  const [stage, setStage] = useState<Stage>(state === "failed" ? "failed" : "starting");
  const started = useRef(false);

  const start = useCallback(async () => {
    const payload = loadPendingPayload(id);
    if (!payload) { setStage("no_payload"); return; }
    setStage("starting");
    try {
      const res = await fetch(`/api/analyses/${id}/report?t=${encodeURIComponent(token)}`, {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload),
      });
      if (res.status === 202 || res.status === 409) { router.refresh(); return; }
      throw new Error(String(res.status));
    } catch {
      setStage("error");
    }
  }, [id, token, router]);

  useEffect(() => {
    if (state !== "waiting" || started.current) return;
    started.current = true;
    void start();
  }, [state, start]);

  const resumeHref = `/analyze?resume=${id}&t=${encodeURIComponent(token)}`;

  if (stage === "starting") {
    return (
      <div className="flex items-center justify-center gap-2 py-10 text-sm text-muted-foreground" aria-live="polite">
        <Loader2 className="size-4 animate-spin" strokeWidth={1.5} aria-hidden />
        결제를 확인했어요. 상세 분석을 시작할게요
      </div>
    );
  }

  return (
    <section className="flex flex-col gap-4 rounded-xl bg-muted/70 p-6" aria-live="polite">
      <h2 className="font-serif text-[22px] leading-snug">
        {stage === "no_payload" ? "대화 파일을 한 번 더 올려 주세요" : "상세 분석을 마치지 못했어요"}
      </h2>
      <p className="text-[15px] leading-7 text-secondary-foreground">
        {stage === "no_payload"
          ? "결제는 완료됐어요. 대화는 서버에 저장하지 않아서, 이 기기에 남아 있지 않으면 같은 파일을 다시 올려야 분석할 수 있어요. 추가 결제는 없어요."
          : "잠시 문제가 생겼어요. 결제는 그대로 남아 있으니 다시 시도해 주세요. 추가 결제는 없어요."}
      </p>
      {stage === "no_payload"
        ? <Link href={resumeHref} className={buttonVariants({ size: "lg", className: "h-12 rounded-full text-base" })}>대화 파일 다시 올리기</Link>
        : (
          <div className="flex flex-col gap-2">
            <Button size="lg" className="h-12 rounded-full text-base" onClick={() => void start()}>다시 시도</Button>
            <Link href={resumeHref} className="py-1 text-center text-sm text-muted-foreground underline-offset-4 hover:underline">
              대화 파일을 다시 올려서 시작하기
            </Link>
          </div>
        )}
    </section>
  );
}

/** 리포트가 완성되면 이 기기에 보관했던 가린 대화를 지운다 */
export function PendingPayloadCleanup({ id }: { id: string }) {
  useEffect(() => { clearPendingPayload(id); }, [id]);
  return null;
}
