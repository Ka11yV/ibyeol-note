"use client";

import { scrollToTopOf } from "@/lib/scroll";
import { track } from "@/lib/track";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { loadRecentTarot, type RecentTarot } from "@/lib/recent-tarot";
import { buttonVariants } from "@/components/ui/button";
import { Loader2 } from "lucide-react";
import { detectSelfHarm, maskText } from "@reconnect/analyzer";
import { Button } from "@/components/ui/button";
import { tarotPath } from "@/lib/recent-path";
import {
  POSITION_SHORT, CONTEXT_OPTIONS, CONTEXT_QUESTION, KIND_LABEL, SITUATION_LABEL, TAROT_KINDS, TAROT_SITUATIONS,
  type TarotContext, type TarotKind, type TarotSituation,
} from "@/lib/tarot/spread";
import { cn } from "@/lib/utils";
import { DeckPicker } from "./deck-picker";
import { DECK_SIZE } from "@/lib/tarot/deck";

/**
 * 타로 시작: 질문 고르기 → 상황 고르기 → 섞어서 펼친 78장 중 5장 고르기 (좌우로 넘기며).
 * 사용자가 고른 자리는 마음을 담는 의식이고, 실제 카드는 서버가 무작위로 정한다(다시 뽑아 원하는 카드를 고르지 못하게).
 */
function Chips<T extends string>({ options, labels, value, onChange, label, small }: {
  options: readonly T[]; labels: Record<T, string>; value: T | null; onChange: (v: T) => void; label: string; small?: boolean;
}) {
  return (
    <div className="flex flex-wrap gap-2" role="radiogroup" aria-label={label}>
      {options.map((o) => (
        <button key={o} type="button" role="radio" aria-checked={value === o} onClick={() => onChange(o)}
          className={cn("rounded-full transition-colors", small ? "px-3.5 py-1.5 text-[14px]" : "px-4 py-2 text-[15px]",
            value === o ? "bg-foreground text-background" : "bg-card text-secondary-foreground ring-1 ring-border hover:bg-muted")}>
          {labels[o]}
        </button>
      ))}
    </div>
  );
}

const PICK = 5;

/** 상황별로 물어볼 것 (만나는 중이면 헤어진 시기·끝낸 사람은 묻지 않는다) */
const contextKeys = (s: TarotSituation | null): (keyof TarotContext)[] =>
  s === "dating" ? ["together", "feeling"] : ["together", "since", "ender", "feeling"];

export function TarotAsk() {
  const router = useRouter();
  const [kind, setKind] = useState<TarotKind | null>(null);
  const [question, setQuestion] = useState("");
  const [situation, setSituation] = useState<TarotSituation | null>(null);
  const [stage, setStageRaw] = useState<"ask" | "pick">("ask");
  const root = useRef<HTMLDivElement>(null);
  // 단계가 바뀌면 그 단계의 첫머리로 (아래 버튼을 누른 자리에 머물면 카드가 화면 위로 밀려 안 보인다)
  const setStage = (s: "ask" | "pick") => { setStageRaw(s); scrollToTopOf(root.current); };
  const [picked, setPicked] = useState<number[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [context, setContext] = useState<TarotContext>({});
  const setCtx = (k: keyof TarotContext, v: string) => setContext((c) => ({ ...c, [k]: c[k] === v ? undefined : v }));

  const ready = kind && situation && (kind !== "custom" || question.trim().length >= 2);

  // 하루에 한 번: 이 기기에서 오늘(한국 시간) 이미 뽑았으면 고르기 전에 알려 준다 (실제 제한은 서버, ?again 은 운영자 확인용)
  const [today, setToday] = useState<RecentTarot | null>(null);
  useEffect(() => {
    if (new URLSearchParams(location.search).has("again")) return;
    const day = (iso: string) => new Date(new Date(iso).getTime() + 9 * 3_600_000).toISOString().slice(0, 10);
    const now = day(new Date().toISOString());
    setToday(loadRecentTarot().find((r) => r.createdAt && day(r.createdAt) === now) ?? null);
  }, []);

  if (today) {
    return (
      <div className="flex flex-col gap-4 rounded-2xl bg-card p-6 ring-1 ring-border">
        <span className="font-hand text-[24px] leading-none text-primary">오늘의 카드는 이미 펼쳤어요</span>
        <p className="text-[15px] leading-7 text-secondary-foreground">타로는 하루에 한 번 볼 수 있어요. 같은 질문을 여러 번 뽑으면 카드의 말이 흐려져요. 자정이 지나면 다시 뽑을 수 있어요.</p>
        <Link href={tarotPath(today.id, today.token)} className={buttonVariants({ size: "lg", className: "h-12 rounded-full text-base" })}>오늘 본 타로 다시 보기</Link>
        <Link href="/analyze" onClick={() => track("tarot_to_analyze", "today")} className="text-center text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline">
          그 사람의 진짜 마음은 대화에 있어요 · 내 대화로 알아보기
        </Link>
      </div>
    );
  }

  function toggle(i: number) {
    if (busy) return;
    setPicked((p) => (p.includes(i) ? p.filter((x) => x !== i) : p.length < PICK ? [...p, i] : p));
  }

  async function draw() {
    if (!kind || !situation || picked.length < PICK) return;
    setBusy(true); setError(null);
    track("tarot_draw", kind);
    try {
      const q = kind === "custom" ? maskText(question.trim()).slice(0, 200) : undefined;
      const res = await fetch("/api/tarot", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kind, situation, question: q, clientSafetyFlag: q ? detectSelfHarm([question]) : false,
          context: Object.fromEntries(contextKeys(situation).filter((k) => context[k]).map((k) => [k, context[k]])),
        }),
      });
      if (res.status === 429) { setError("타로는 하루에 한 번 볼 수 있어요. 자정이 지나면 다시 뽑을 수 있어요."); setBusy(false); return; }
      if (!res.ok) throw new Error(String(res.status));
      const { id, token } = (await res.json()) as { id: string; token: string };
      router.push(tarotPath(id, token));
    } catch {
      setError("카드를 뽑지 못했어요. 잠시 후 다시 시도해 주세요.");
      setBusy(false);
    }
  }

  if (stage === "ask") {
    return (
      <div ref={root} className="flex flex-col gap-8">
        <div className="flex flex-col gap-3">
          <h2 className="font-serif text-[22px]">무엇이 궁금한가요</h2>
          <Chips options={TAROT_KINDS} labels={KIND_LABEL} value={kind} onChange={setKind} label="질문" />
          {kind === "custom" && (
            <label className="flex flex-col gap-2">
              <textarea value={question} onChange={(e) => setQuestion(e.target.value)} maxLength={200} rows={3} autoFocus
                placeholder="예: 그 사람은 아직 나를 생각할까?"
                className="resize-none rounded-xl bg-card px-4 py-3 text-[16px] leading-7 ring-1 ring-border outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring" />
              <span className="text-xs text-muted-foreground">이름은 빼고 적어 주세요. 질문은 풀이를 만든 뒤 지워요.</span>
            </label>
          )}
        </div>
        <div className="flex flex-col gap-3">
          <h2 className="font-serif text-[22px]">지금 두 사람은</h2>
          <Chips options={TAROT_SITUATIONS} labels={SITUATION_LABEL} value={situation} onChange={setSituation} label="상황" />
        </div>
        {situation && (
          <div className="flex flex-col gap-4 rounded-2xl bg-card/60 p-4 ring-1 ring-border sm:p-5">
            <div className="flex flex-col gap-0.5">
              <h2 className="font-serif text-[19px]">카드를 펼치기 전에, 조금만 들려주세요</h2>
              <span className="text-sm text-muted-foreground">고른 만큼 풀이가 깊어져요. 건너뛰어도 괜찮아요.</span>
            </div>
            {contextKeys(situation).map((k) => {
              const opts = CONTEXT_OPTIONS[k] as Record<string, string>;
              return (
                <div key={k} className="flex flex-col gap-2">
                  <span className="text-sm text-secondary-foreground">{CONTEXT_QUESTION[k]}</span>
                  <Chips small options={Object.keys(opts)} labels={opts} value={(context[k] as string | undefined) ?? null}
                    onChange={(v) => setCtx(k, v)} label={CONTEXT_QUESTION[k]} />
                </div>
              );
            })}
          </div>
        )}
        <div className="flex flex-col gap-2">
          <Button size="lg" className="h-12 rounded-full text-base" disabled={!ready} onClick={() => setStage("pick")}>
            카드 펼치기
          </Button>
          <span className="text-center text-xs text-muted-foreground">타로는 하루에 한 번 볼 수 있어요</span>
        </div>
      </div>
    );
  }

  return (
    <div ref={root} className="flex flex-col items-center gap-6">
      <div className="flex flex-col items-center gap-1 text-center">
        <p className="font-hand text-[26px] leading-none text-primary">마음속으로 질문을 떠올리며</p>
        <h2 className="font-serif text-[22px]">카드 다섯 장을 골라 주세요</h2>
        <p className="text-sm tabular-nums text-muted-foreground">{picked.length} / {PICK}</p>
      </div>

      {/* 섞고 → 78장을 펼치고 → 좌우로 넘기며 고르기 */}
      <DeckPicker count={DECK_SIZE} pick={PICK} picked={picked} onToggle={toggle} labels={POSITION_SHORT} disabled={busy} />

      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      <div className="flex w-full max-w-sm flex-col gap-2">
        <Button size="lg" className="h-12 rounded-full text-base" disabled={picked.length < PICK || busy} onClick={draw}>
          {busy ? <><Loader2 className="animate-spin" aria-hidden />카드를 뒤집는 중</> : "이 카드로 볼게요"}
        </Button>
        <button type="button" onClick={() => { setStage("ask"); setPicked([]); }} className="py-1 text-sm text-muted-foreground hover:text-foreground">
          질문 다시 고르기
        </button>
      </div>
    </div>
  );
}
