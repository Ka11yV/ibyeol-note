"use client";

import { track } from "@/lib/track";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { maskText } from "@reconnect/analyzer";
import { AlertCircle, Loader2, Send } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { resultPath, saveRecent } from "@/lib/recent";
import { localAnalysis, useLocalAnalysis } from "@/lib/local-analysis";
import { savePendingPayload } from "@/lib/pending-payload";
import type { SelectedResult } from "@/workers/protocol";

type Status = "breakup" | "dating";
type Goal = "reunite" | "understand" | "move_on";

function Pills<T extends string>({ value, onChange, options, label }: {
  value: T | null; onChange: (v: T) => void; options: { value: T; label: string }[]; label: string;
}) {
  return (
    <div role="radiogroup" aria-label={label} className="flex flex-wrap gap-2">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          role="radio"
          aria-checked={value === o.value}
          onClick={() => onChange(o.value)}
          className={cn(
            "rounded-lg border px-4 py-2.5 text-[15px] transition-colors",
            value === o.value ? "border-foreground bg-foreground text-background" : "border-border bg-card",
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

/** 분석 전 짧은 질문 3개 (명세 9-1) → 서버로 통계 + 마스킹 구간 전송 */
export function ContextForm({ selected, participantNames }: { selected: SelectedResult; participantNames: string[] }) {
  const router = useRouter();
  const [status, setStatus] = useState<Status | null>(null);
  const [reason, setReason] = useState("");
  const [goal, setGoal] = useState<Goal | null>(null);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { resume } = useLocalAnalysis();

  async function submit() {
    if (!status) return;
    setSending(true);
    setError(null);
    const payload = {
      stats: selected.stats,
      segments: selected.segments,
      clientSafetyFlag: selected.safetyFlag,
      userContext: {
        status,
        // 사용자가 직접 쓴 글에도 이름·연락처가 있을 수 있어 같은 규칙으로 가린다
        ...(reason.trim() ? { breakupReason: maskText(reason.trim(), participantNames).slice(0, 300) } : {}),
        ...(goal ? { goal } : {}),
      },
    };

    // 결제는 끝났는데 이 기기에 대화가 없어 다시 올린 경우: 바로 상세 분석을 시작한다
    if (resume) {
      try {
        const res = await fetch(`/api/analyses/${resume.id}/report?t=${encodeURIComponent(resume.token)}`, {
          method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload),
        });
        if (res.status === 202 || res.status === 409) {
          localAnalysis.setResume(null);
          router.push(resultPath(resume.id, resume.token));
          return;
        }
        throw new Error(String(res.status));
      } catch {
        setError("상세 분석을 시작하지 못했어요. 잠시 후 다시 시도해 주세요.");
        setSending(false);
        return;
      }
    }

    try {
      const via = localAnalysis.via();
      track("submit", via);
      const res = await fetch("/api/analyses", {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-Chat-Via": via },
        body: JSON.stringify(payload),
      });
      if (res.status === 429) {
        const { reason } = (await res.json().catch(() => ({}))) as { reason?: string };
        track("submit_fail", reason === "global_day" ? "busy" : "limit");
        setError(reason === "global_day"
          ? "오늘은 분석 요청이 많아 잠시 멈췄어요. 내일 다시 시도해 주세요."
          : "새 대화 분석은 하루 3번까지 할 수 있어요. 내일 다시 시도해 주세요. 이미 분석한 대화는 다시 올리면 이전 결과를 볼 수 있어요.");
        setSending(false);
        return;
      }
      if (!res.ok) throw new Error(String(res.status));
      const { id, token, reused } = (await res.json()) as { id: string; token: string; reused?: boolean };
      saveRecent({ id, token, createdAt: new Date().toISOString() });
      // 상세 분석은 결제 후에 하므로, 그때 보낼 가린 대화를 이 기기에만 24시간 보관한다
      savePendingPayload(id, payload);
      // 이미 분석한 대화면 이전 결과로 (새 링크가 발급돼 예전 링크는 닫힌다 → 결과 화면에서 알린다)
      router.push(reused ? `${resultPath(id, token)}&again=1` : resultPath(id, token));
    } catch {
      track("submit_fail", "error");
      setError("분석을 시작하지 못했어요. 잠시 후 다시 시도해 주세요.");
      setSending(false);
    }
  }

  return (
    <section className="flex flex-col gap-5 rounded-xl bg-card p-5 ring-1 ring-border">
      <div className="flex flex-col gap-1">
        <h2 className="font-serif text-[22px]">조금만 더 알려 주세요</h2>
        <p className="text-sm text-muted-foreground">더 맞는 이야기를 드리는 데 써요.</p>
      </div>

      <div className="flex flex-col gap-2">
        <p className="text-sm font-medium">지금 두 사람은 어떤 상태인가요?</p>
        <Pills label="현재 상태" value={status} onChange={setStatus}
          options={[{ value: "breakup", label: "헤어졌어요" }, { value: "dating", label: "만나고 있어요" }]} />
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor="reason" className="text-sm font-medium">
          {status === "dating" ? "요즘 부딪히는 이유가 뭐라고 생각하세요?" : "헤어진 이유가 뭐라고 생각하세요?"}
          <span className="ml-1 font-normal text-muted-foreground">(선택)</span>
        </label>
        <textarea
          id="reason"
          value={reason}
          maxLength={300}
          rows={3}
          onChange={(e) => setReason(e.target.value)}
          placeholder="편하게 적어 주세요"
          className="resize-none rounded-xl border border-input bg-background px-3 py-2 text-base outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
        />
      </div>

      <div className="flex flex-col gap-2">
        <p className="text-sm font-medium">지금 가장 바라는 건요? <span className="font-normal text-muted-foreground">(선택)</span></p>
        <Pills label="원하는 것" value={goal} onChange={setGoal}
          options={[
            { value: "reunite", label: "다시 만나고 싶어요" },
            { value: "understand", label: "그냥 이해하고 싶어요" },
            { value: "move_on", label: "정리하고 싶어요" },
          ]} />
      </div>

      {error && (
        <Alert variant="destructive">
          <AlertCircle aria-hidden />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <Button size="lg" className="h-12 rounded-full text-base" disabled={!status || sending} onClick={submit}>
        {sending ? <Loader2 className="animate-spin" aria-hidden /> : <Send aria-hidden />}
        {sending ? "보내는 중" : resume ? "상세 분석 시작" : "분석 시작"}
      </Button>
      <p className="text-center text-xs text-muted-foreground">
        위 통계와, 이름·연락처를 가린 일부 대화만 보내요. 원문은 보내지 않아요.
      </p>
    </section>
  );
}
