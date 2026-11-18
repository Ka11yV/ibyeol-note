"use client";

/**
 * 카톡 파일을 받기 전에: 지어낸 대화로 만든 예시 리포트를 세 장으로 나눠 한 장씩 넘겨 보여 준다.
 * '무엇을 받게 되는지'와 '대화를 어떻게 다루는지'를 먼저 알고 나서 파일을 올리게 해, 첫 단계의 거부감을 줄인다.
 * 모든 대화·수치는 지어낸 예시다.
 */
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, FileText, ShieldCheck } from "lucide-react";
import { AttachmentMap } from "@/components/result/attachment-map";
import { PenCircle, PenNote, PenUnderline } from "@/components/notes/pen";
import { track } from "@/lib/track";
import { cn } from "@/lib/utils";

type Who = "나" | "상대";
const CHAT: { who: Who; text: string; note?: string }[] = [
  { who: "상대", text: "오늘도 하루 종일 연락 없었네", note: "확인을 구하는 말" },
  { who: "상대", text: "나만 기다리는 것 같아" },
  { who: "나", text: "일이 많았어 미안" },
  { who: "나", text: "나중에 얘기하자", note: "대화를 미룸" },
];
const LOOP = ["연락이 뜸해짐", "상대가 마음을 확인하려 함", "내가 대화를 미룸", "서운함이 쌓임"];

function Bubble({ who, text, marked }: { who: Who; text: string; marked?: boolean }) {
  return (
    <p className={cn("relative w-fit rounded-lg px-3 py-2 text-[15px] leading-6", who === "나" ? "bg-bubble-me" : "bg-bubble-partner")}>
      {text}{marked && <PenUnderline />}
    </p>
  );
}

function Paper({ children }: { children: React.ReactNode }) {
  return (
    <div className="paper relative flex flex-col gap-4 rounded-[4px] py-6 pl-[calc(var(--margin-x)+14px)] pr-5">
      <span className="tape" aria-hidden />
      <span className="text-xs text-muted-foreground">예시 · 지어낸 대화로 만든 리포트</span>
      {children}
    </div>
  );
}

const SLIDES: { chapter: string; title: string; visual: React.ReactNode; explain: React.ReactNode }[] = [
  {
    chapter: "1장 · 무료",
    title: "두 사람이 되풀이한 고리",
    visual: (
      <Paper>
        <div className="flex flex-col gap-1.5">
          {CHAT.map((m, i) => {
            const mine = m.who === "나";
            return (
              <div key={i} className={cn("flex max-w-full items-center gap-2", mine ? "flex-row-reverse self-end" : "self-start", i === 2 && "mt-2")}>
                <Bubble who={m.who} text={m.text} marked={!!m.note} />
                {m.note && <PenNote flip={mine}>{m.note}</PenNote>}
              </div>
            );
          })}
        </div>
        <ol className="flex flex-col gap-1.5 pt-1">
          {LOOP.map((s, i) => (
            <li key={s} className="flex items-center gap-2 text-[14px]">
              <span className="w-4 text-right font-serif tabular-nums text-muted-foreground">{i + 1}</span>{s}
            </li>
          ))}
        </ol>
        <p className="font-hand text-[24px] leading-7 text-primary">
          3월부터 같은 장면이 <span className="relative mx-1.5 inline-block">11번<PenCircle /></span> 반복됐어요
        </p>
      </Paper>
    ),
    explain: (
      <>
        <p>싸움의 주제는 매번 달라도, 누가 먼저 다가가고 누가 물러서는지의 <b className="font-semibold">순서</b>는 대화에 그대로 반복돼 있어요.</p>
        <p>대화 전체에서 그 고리를 찾아 실제 말풍선에 밑줄을 긋고 메모를 달아요. <b className="font-semibold">1장은 무료로 끝까지</b> 읽을 수 있어요.</p>
      </>
    ),
  },
  {
    chapter: "2장",
    title: "그 말 아래 있던 마음",
    visual: (
      <Paper>
        <div className="mx-auto w-full max-w-[280px]">
          <AttachmentMap compact me={{ anxiety: 0.36, avoidance: 0.71 }} partner={{ anxiety: 0.79, avoidance: 0.3 }} />
        </div>
        <PenNote block>상대는 연락이 끊기면 버려질까 불안해지고, 나는 가까워질수록 숨이 막혀 한 발 물러섰어요.</PenNote>
      </Paper>
    ),
    explain: (
      <>
        <p>연애 심리학의 <b className="font-semibold">애착 이론</b>으로 두 사람을 봐요. 버림받을까 걱정하는 마음(불안)과 가까워지면 불편한 마음(회피), 두 축 위에서 각자 어디쯤 서 있는지 짚어요.</p>
        <p>누가 나빴는지가 아니라, 서로 다른 방식으로 사랑을 확인하려다 엇갈린 지점을 보여 줘요. 진단이 아니라 대화에서 보이는 경향이에요.</p>
      </>
    ),
  },
  {
    chapter: "3장",
    title: "다음 걸음",
    visual: (
      <Paper>
        <p className="font-serif text-[16px] leading-7">지금은 연락보다 <span className="relative">2주쯤 거리를 두는 쪽<PenUnderline /></span>이 나아요. 상대가 불안할 때 몰아서 대화하면 같은 고리가 다시 시작되기 쉬워요.</p>
        <div className="flex flex-col items-end gap-1">
          <span className="text-xs text-muted-foreground">첫 메시지 초안</span>
          <p className="rounded-lg rounded-tr-sm bg-bubble-me px-3 py-2 text-[15px] leading-6">
            잘 지내? 지난번엔 내가 얘기를 자꾸 미뤘던 것 같아. 그때 하고 싶었던 말, 이제라도 듣고 싶어.
          </p>
        </div>
      </Paper>
    ),
    explain: (
      <>
        <p>지금 연락해도 괜찮은지, 괜찮다면 언제 어떤 말로 시작할지 상대의 성향에 맞춰 적어요. 다시 만나지 않기로 했다면, 다음 연애에서 같은 고리를 알아보는 법을 적어요.</p>
        <p className="flex gap-2 rounded-xl bg-muted/70 p-3 text-[14px] leading-6">
          <ShieldCheck className="mt-0.5 size-4 shrink-0 text-primary" strokeWidth={1.75} aria-hidden />
          <span>대화는 <b className="font-semibold">이 기기 안에서</b> 읽고, 이름·연락처는 먼저 가려요. 원문은 서버에 저장하지 않고, 결과도 언제든 지울 수 있어요.</span>
        </p>
      </>
    ),
  },
];

export function SampleTour({ onDone }: { onDone: () => void }) {
  const [i, setI] = useState(0);
  const touch = useRef<number | null>(null);
  const top = useRef<HTMLDivElement>(null);
  const last = i === SLIDES.length - 1;
  const s = SLIDES[i];

  useEffect(() => { track("tour_step", String(i + 1)); }, [i]);

  const go = (n: number) => {
    setI(Math.max(0, Math.min(SLIDES.length - 1, n)));
    top.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };
  const finish = (how: "done" | "skip") => { track(how === "done" ? "tour_done" : "tour_skip", String(i + 1)); onDone(); };

  return (
    <div ref={top} className="flex scroll-mt-28 flex-col gap-5"
      onTouchStart={(e) => { touch.current = e.touches[0].clientX; }}
      onTouchEnd={(e) => {
        if (touch.current === null) return;
        const dx = e.changedTouches[0].clientX - touch.current;
        touch.current = null;
        if (Math.abs(dx) > 60) go(i + (dx < 0 ? 1 : -1));
      }}>
      <div className="flex flex-col gap-1 pt-2">
        <span className="text-sm text-muted-foreground">파일을 올리기 전에, 무엇을 받게 되는지 먼저 보여 드릴게요</span>
        <h1 className="font-serif text-[26px] leading-snug">이별노트는 이렇게 읽어 드려요</h1>
      </div>

      {/* 진행 표시 */}
      <div className="flex items-center gap-2" aria-label={`${SLIDES.length}장 중 ${i + 1}장`}>
        {SLIDES.map((_, n) => (
          <button key={n} type="button" onClick={() => go(n)} aria-label={`${n + 1}장 보기`}
            className={cn("h-1.5 flex-1 rounded-full transition-colors", n <= i ? "bg-primary" : "bg-muted")} />
        ))}
        <span className="pl-1 text-xs tabular-nums text-muted-foreground">{i + 1} / {SLIDES.length}</span>
      </div>

      <section key={i} className="flex animate-in fade-in slide-in-from-right-4 flex-col gap-4 duration-300" aria-live="polite">
        <div className="flex items-baseline gap-2">
          <span className="font-hand text-[22px] leading-none text-primary">{s.chapter}</span>
          <h2 className="text-[19px] font-semibold">{s.title}</h2>
        </div>
        {s.visual}
        <div className="flex flex-col gap-3 text-[15px] leading-7 text-secondary-foreground">{s.explain}</div>
      </section>

      <div className="flex items-center gap-3 pt-1">
        {i > 0 && (
          <button type="button" onClick={() => go(i - 1)}
            className="flex h-12 items-center gap-1 rounded-full px-4 text-[15px] text-secondary-foreground ring-1 ring-border hover:bg-muted">
            <ChevronLeft className="size-4" strokeWidth={1.75} aria-hidden />이전
          </button>
        )}
        {last ? (
          <button type="button" onClick={() => finish("done")}
            className="flex h-12 flex-1 items-center justify-center rounded-full bg-primary text-base font-semibold text-primary-foreground">
            내 대화로 1장 무료로 읽기
          </button>
        ) : (
          <button type="button" onClick={() => go(i + 1)}
            className="flex h-12 flex-1 items-center justify-center gap-1 rounded-full bg-foreground text-base font-semibold text-background">
            다음<ChevronRight className="size-4" strokeWidth={1.75} aria-hidden />
          </button>
        )}
      </div>
      <div className="flex items-center justify-between text-sm text-muted-foreground">
        <button type="button" onClick={() => finish("skip")} className="underline-offset-4 hover:text-foreground hover:underline">건너뛰고 바로 올리기</button>
        <Link href="/sample" className="flex items-center gap-1 underline-offset-4 hover:text-foreground hover:underline">
          <FileText className="size-3.5" strokeWidth={1.75} aria-hidden />예시 리포트 전체 보기
        </Link>
      </div>
    </div>
  );
}
