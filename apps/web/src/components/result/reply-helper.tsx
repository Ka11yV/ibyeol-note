"use client";

import { useEffect, useState } from "react";
import { Check, Copy, Loader2 } from "lucide-react";
import { detectSelfHarm, maskText } from "@reconnect/analyzer";
import { PenUnderline } from "@/components/notes/pen";
import { Button } from "@/components/ui/button";
import type { ReplyHelpOutputT } from "@/lib/analysis/schema";
import { cn } from "@/lib/utils";
import { SafetyBanner } from "./safety-banner";

/**
 * 답장 도우미 (상세 리포트 결제 후 30일, 3번).
 * 받은 메시지는 이 기기에서 전화번호·링크 등을 가린 뒤 보내고, 서버는 저장하지 않는다. 결과도 저장하지 않아 화면을 떠나면 사라진다.
 */
interface Allowance { remaining: number; until: string; open: boolean }
type Result = ReplyHelpOutputT & { safetyFlag: boolean };

const SITUATIONS = [
  ["after_silence", "한동안 연락이 없다가"],
  ["right_after_breakup", "헤어진 직후에"],
  ["ongoing_talk", "다시 주고받는 중에"],
  ["other", "기타"],
] as const;

const STANCE: Record<ReplyHelpOutputT["stance"], string> = {
  reply_warmly: "따뜻하게 답해도 좋아요",
  reply_lightly: "짧고 가볍게 답해요",
  wait_then_reply: "조금 시간을 두고 답해요",
  respect_boundary: "그 뜻을 존중하는 답이 좋아요",
  safety_first: "답장보다 안전이 먼저예요",
};

const LINES = ["보낸 말을 읽고 있어요", "두 사람의 고리에 비춰 보고 있어요", "그 사람에게 맞는 말을 고르고 있어요"];

const ERRORS: Record<string, string> = {
  used_up: "답장 도우미를 모두 사용했어요.",
  expired: "답장 도우미 사용 기간이 지났어요.",
  failed: "답을 만들지 못했어요. 횟수는 차감되지 않았어요. 잠시 후 다시 시도해 주세요.",
};

function fmtDate(iso: string) {
  const d = new Date(iso);
  return `${d.getMonth() + 1}월 ${d.getDate()}일`;
}

export function ReplyHelper({ id, token, initial }: { id: string; token: string; initial: Allowance }) {
  const [allowance, setAllowance] = useState(initial);
  const [message, setMessage] = useState("");
  const [situation, setSituation] = useState<(typeof SITUATIONS)[number][0]>("after_silence");
  const [draft, setDraft] = useState("");
  const [showDraft, setShowDraft] = useState(false);
  const [busy, setBusy] = useState(false);
  const [line, setLine] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<Result | null>(null);
  const [copied, setCopied] = useState<number | null>(null);

  useEffect(() => {
    if (!busy) return;
    setLine(0);
    const t = setInterval(() => setLine((l) => Math.min(l + 1, LINES.length - 1)), 3000);
    return () => clearInterval(t);
  }, [busy]);

  async function submit() {
    if (!message.trim() || busy) return;
    setBusy(true); setError(null); setResult(null);
    try {
      const partnerMessage = maskText(message.trim());
      const myDraft = draft.trim() ? maskText(draft.trim()) : undefined;
      const res = await fetch(`/api/analyses/${id}/reply?t=${encodeURIComponent(token)}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ partnerMessage, situation, myDraft, clientSafetyFlag: detectSelfHarm([message, draft]) }),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) { setError(ERRORS[body.error] ?? ERRORS.failed); return; }
      const { allowance: next, ...out } = body as Result & { allowance: Allowance };
      setAllowance(next);
      setResult(out);
    } catch {
      setError(ERRORS.failed);
    } finally {
      setBusy(false);
    }
  }

  async function copy(text: string, i: number) {
    try { await navigator.clipboard.writeText(text); } catch { /* 길게 눌러 복사 */ }
    setCopied(i);
    setTimeout(() => setCopied(null), 2000);
  }

  const closed = !allowance.open;

  return (
    <section id="reply-helper" className="flex scroll-mt-6 flex-col gap-5 rounded-2xl bg-card p-5 ring-1 ring-border sm:p-6">
      <div className="flex flex-col gap-2">
        <span className="font-hand text-[22px] leading-none text-primary">답장 도우미</span>
        <h2 className="font-serif text-[24px] leading-snug">그 사람에게서 연락이 왔나요?</h2>
        <p className="text-[15px] leading-7 text-secondary-foreground">
          받은 메시지를 붙여 넣으면, 이 리포트에서 본 그 사람의 애착 성향과 두 사람의 대화를 바탕으로 어떻게 답하면 좋을지 함께 봐 드려요.
        </p>
        <p className="text-sm tabular-nums text-muted-foreground">
          {closed
            ? (allowance.remaining <= 0 ? "모두 사용했어요" : `${fmtDate(allowance.until)}에 사용 기간이 끝났어요`)
            : `${allowance.remaining}번 남음 · ${fmtDate(allowance.until)}까지`}
        </p>
      </div>

      {!closed && (
        <div className="flex flex-col gap-4">
          <label className="flex flex-col gap-2">
            <span className="text-sm font-medium">그 사람이 보낸 메시지</span>
            <textarea
              value={message} onChange={(e) => setMessage(e.target.value)} maxLength={1500} rows={4}
              placeholder="예: 잘 지내? 갑자기 생각나서 연락해 봤어"
              className="resize-y rounded-xl bg-background px-4 py-3 text-[16px] leading-7 ring-1 ring-border outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring"
            />
            <span className="text-xs leading-5 text-muted-foreground">
              이름은 지우거나 &lsquo;그 사람&rsquo;으로 바꿔 주세요. 전화번호·링크는 이 기기에서 가린 뒤 보내요. 메시지와 답은 저장하지 않아요.
            </span>
          </label>

          <div className="flex flex-col gap-2">
            <span className="text-sm font-medium">언제 온 연락인가요</span>
            <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="연락이 온 상황">
              {SITUATIONS.map(([k, label]) => (
                <button key={k} type="button" role="radio" aria-checked={situation === k} onClick={() => setSituation(k)}
                  className={cn("rounded-full px-3.5 py-1.5 text-sm transition-colors",
                    situation === k ? "bg-foreground text-background" : "bg-muted/70 text-secondary-foreground hover:bg-muted")}>
                  {label}
                </button>
              ))}
            </div>
          </div>

          {showDraft ? (
            <label className="flex flex-col gap-2">
              <span className="text-sm font-medium">보내려고 써 둔 답장 (선택)</span>
              <textarea value={draft} onChange={(e) => setDraft(e.target.value)} maxLength={800} rows={3}
                className="resize-y rounded-xl bg-background px-4 py-3 text-[16px] leading-7 ring-1 ring-border outline-none focus-visible:ring-2 focus-visible:ring-ring" />
            </label>
          ) : (
            <button type="button" onClick={() => setShowDraft(true)} className="w-fit text-sm text-muted-foreground underline underline-offset-4 hover:text-foreground">
              써 둔 답장이 있으면 같이 봐 드려요
            </button>
          )}

          <Button size="lg" className="h-12 rounded-full text-base" disabled={!message.trim() || busy} onClick={submit}>
            {busy ? <><Loader2 className="animate-spin" aria-hidden />{LINES[line]}</> : "어떻게 답할지 보기"}
          </Button>
          <p className="text-xs leading-5 text-muted-foreground">한 번 볼 때마다 1번이 차감돼요. 답을 만들지 못하면 차감되지 않아요.</p>
        </div>
      )}

      {error && <p role="alert" className="rounded-xl bg-muted/70 p-4 text-[15px] leading-7">{error}</p>}

      {result && <ReplyResultView result={result} copied={copied} onCopy={copy} />}
    </section>
  );
}

function ReplyResultView({ result, copied, onCopy }: { result: Result; copied: number | null; onCopy: (t: string, i: number) => void }) {
  return (
    <div className="flex flex-col gap-6 border-t border-border pt-6" aria-live="polite">
      {result.safetyFlag && <SafetyBanner />}

      <div className="flex flex-col gap-2">
        <span className="text-xs text-muted-foreground">이 메시지에 담겼을 수 있는 마음</span>
        <p className="text-[16px] leading-8">{result.reading}</p>
      </div>

      <div className="paper relative flex flex-col gap-2 rounded-[4px] py-6 pl-[calc(var(--margin-x)+16px)] pr-5">
        <span className="tape" aria-hidden />
        <p className="font-hand text-[26px] leading-9 text-primary">
          <span className="relative">{STANCE[result.stance]}<PenUnderline /></span>
        </p>
        <p className="text-[15px] leading-7 text-secondary-foreground">{result.stanceReason}</p>
        <p className="text-[15px] leading-7 text-secondary-foreground">{result.timing}</p>
      </div>

      {result.drafts.length > 0 && (
        <div className="flex flex-col gap-4">
          <span className="text-xs text-muted-foreground">이렇게 답해 볼 수 있어요</span>
          {result.drafts.map((d, i) => (
            <div key={i} className="flex flex-col items-end gap-1.5">
              <span className="font-hand text-xl leading-none text-primary">{d.tone}</span>
              <p className="max-w-[90%] rounded-lg rounded-tr-sm bg-bubble-me px-3 py-2 text-[15px] leading-6">{d.text}</p>
              <div className="flex max-w-[90%] items-start justify-end gap-3">
                <span className="text-right text-sm leading-6 text-muted-foreground">{d.why}</span>
                <button type="button" onClick={() => onCopy(d.text, i)} aria-label="답장 복사"
                  className="flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-xs ring-1 ring-border hover:bg-muted">
                  {copied === i ? <Check className="size-3.5" aria-hidden /> : <Copy className="size-3.5" aria-hidden />}
                  {copied === i ? "복사함" : "복사"}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {result.draftFeedback && (
        <div className="flex flex-col gap-2 rounded-xl bg-muted/70 p-4">
          <span className="text-xs text-muted-foreground">써 둔 답장에 대해</span>
          <p className="text-[15px] leading-7">{result.draftFeedback}</p>
        </div>
      )}

      {result.avoid.length > 0 && (
        <div className="flex flex-col gap-2">
          <span className="text-xs text-muted-foreground">지금은 피하면 좋은 말</span>
          <ul className="flex flex-col gap-1.5">
            {result.avoid.map((a) => <li key={a} className="text-[15px] leading-7 text-secondary-foreground line-through decoration-primary/50">{a}</li>)}
          </ul>
        </div>
      )}

      <div className="flex flex-col gap-2">
        <span className="text-xs text-muted-foreground">보낸 뒤에는</span>
        <p className="text-[15px] leading-7">{result.afterReply}</p>
      </div>

      <p className="text-xs leading-5 text-muted-foreground">
        이 답은 저장되지 않아요. 필요하면 복사해 두세요. 대화의 일부만 보고 쓴 제안이라, 마지막 판단은 직접 해 주세요.
      </p>
    </div>
  );
}
