"use client";

/**
 * 카톡 파일을 받기 전에: 지어낸 대화로 만든 예시 리포트를 세 장으로 나눠 한 장씩 넘겨 보여 준다.
 * '무엇을 받게 되는지'와 '대화를 어떻게 다루는지'를 먼저 알고 나서 파일을 올리게 해, 첫 단계의 거부감을 줄인다.
 * 모든 대화·수치는 지어낸 예시다.
 */
import { scrollToTopOf } from "@/lib/scroll";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, FileText, ShieldCheck } from "lucide-react";
import { PenCircle, PenNote, PenUnderline } from "@/components/notes/pen";
import { track } from "@/lib/track";
import { cn } from "@/lib/utils";

/*
 * 예시 커플 (메인 화면 예시와 겹치지 않게 다른 사람들): 상대는 약속을 자주 미루고,
 * 나는 서운함을 '응', '괜찮아'로 삼키다가 세 번째에 한꺼번에 터진다.
 */
type Who = "나" | "상대";

function Bubble({ who, text, marked }: { who: Who; text: string; marked?: boolean }) {
  return (
    <p className={cn("relative w-fit rounded-lg px-3 py-2 text-[15px] leading-6", who === "나" ? "bg-bubble-me" : "bg-bubble-partner")}>
      {text}{marked && <PenUnderline />}
    </p>
  );
}

function Line({ who, text, note }: { who: Who; text: string; note?: string }) {
  const mine = who === "나";
  return (
    <div className={cn("flex max-w-full items-center gap-2", mine ? "flex-row-reverse self-end" : "self-start")}>
      <Bubble who={who} text={text} marked={!!note} />
      {note && <PenNote flip={mine}>{note}</PenNote>}
    </div>
  );
}

function Paper({ children }: { children: React.ReactNode }) {
  return (
    <div className="paper relative flex flex-col gap-3 rounded-[4px] py-5 pl-[calc(var(--margin-x)+12px)] pr-4">
      <span className="tape" aria-hidden />
      <span className="text-xs text-muted-foreground">예시 · 지어낸 대화로 만든 리포트</span>
      {children}
    </div>
  );
}

/** 같은 장면이 언제 되풀이됐는지 (날짜 · 상대의 말 → 나의 답) */
const REPEATS = [
  { date: "1월 13일", them: "이번 주말 일이 생겼어", me: "응", tone: "삼킴" },
  { date: "3월 2일", them: "미안 또 미뤄야 할 듯", me: "괜찮아", tone: "삼킴" },
  { date: "4월 27일", them: "다음 주에 보자", me: "그래 넌 늘 바쁘잖아", tone: "터짐" },
];

/** 겉으로 한 말과 그 아래 있던 마음 */
const BENEATH = [
  { who: "나" as Who, said: "응", felt: "또 미뤄졌네. 서운하다고 하면 귀찮아할까 봐 말 못 하겠어" },
  { who: "상대" as Who, said: "화났어?", felt: "뭘 잘못했는지 모르겠어. 물어보는 것 말고는 방법을 모르겠어" },
  { who: "나" as Who, said: "아니 괜찮아", felt: "알아서 알아 주길 바라. 내가 말해야만 아는 거면 의미 없어" },
];

const SLIDES: { chapter: string; title: string; visual: React.ReactNode; explain: React.ReactNode }[] = [
  {
    chapter: "1장 · 무료",
    title: "같은 장면이 되풀이된 날들",
    visual: (
      <Paper>
        <div className="flex flex-col gap-1.5">
          <Line who="상대" text="미안 이번 주말도 일이 생겼어" />
          <Line who="나" text="응" note="서운함을 단답으로" />
          <Line who="상대" text="화났어?" />
          <Line who="나" text="아니 괜찮아" note="괜찮지 않은 '괜찮아'" />
        </div>
        <ol className="flex flex-col gap-2 border-t border-dashed border-foreground/15 pt-3">
          {REPEATS.map((r) => (
            <li key={r.date} className="grid grid-cols-[60px_1fr] items-baseline gap-2 text-[14px]">
              <span className="font-serif tabular-nums text-muted-foreground">{r.date}</span>
              <span>
                약속 미뤄짐 → <b className={cn("font-semibold", r.tone === "터짐" && "text-primary")}>“{r.me}”</b>
                <span className="ml-1 font-hand text-[18px] leading-none text-primary">{r.tone}</span>
              </span>
            </li>
          ))}
        </ol>
        <p className="font-hand text-[24px] leading-7 text-primary">
          두 번 삼킨 서운함이 <span className="relative mx-1.5 inline-block">세 번째<PenCircle /></span>에 한꺼번에 터졌어요
        </p>
      </Paper>
    ),
    explain: (
      <>
        <p>헤어질 때의 싸움만 보면 갑자기 터진 것 같지만, 대화 전체를 보면 <b className="font-semibold">같은 장면이 몇 번이고 반복</b>된 경우가 많아요.</p>
        <p>언제, 어떤 말 다음에, 누가 어떻게 반응했는지 날짜와 실제 말풍선으로 짚어 드려요. <b className="font-semibold">1장은 무료로 끝까지</b> 읽을 수 있어요.</p>
      </>
    ),
  },
  {
    chapter: "2장",
    title: "그 말 아래 있던 마음",
    visual: (
      <Paper>
        <ul className="flex flex-col gap-4">
          {BENEATH.map((b, i) => (
            <li key={i} className="flex flex-col gap-1.5">
              <div className={cn("flex", b.who === "나" ? "justify-end" : "justify-start")}><Bubble who={b.who} text={b.said} /></div>
              <PenNote block flip={b.who === "나"}>{b.felt}</PenNote>
            </li>
          ))}
        </ul>
        <div className="flex flex-wrap gap-2 pt-1 text-[13px]">
          <span className="rounded-full bg-bubble-me px-3 py-1">나 · 불안 신호: 서운함을 숨기고 알아채 주길 기다림</span>
          <span className="rounded-full bg-bubble-partner px-3 py-1">상대 · 회피 신호: 감정 대화를 피하고 확인만 반복</span>
        </div>
      </Paper>
    ),
    explain: (
      <>
        <p>겉으로 한 말과 그 아래 있던 마음은 자주 달라요. 연애 심리학의 <b className="font-semibold">애착 이론</b>으로, 두 사람이 사랑을 확인하려던 방식이 어떻게 엇갈렸는지 읽어요.</p>
        <p>누가 나빴는지가 아니라 서로의 마음이 왜 닿지 않았는지를 보여 줘요. 진단이 아니라 대화에서 보이는 경향이에요.</p>
      </>
    ),
  },
  {
    chapter: "3장",
    title: "다음 걸음",
    visual: (
      <Paper>
        <p className="font-serif text-[16px] leading-7">다시 연락한다면 사과보다 <span className="relative">그때 삼킨 마음을 먼저<PenUnderline /></span> 말하는 게 좋아요. 상대는 무엇이 문제였는지 끝내 몰랐을 가능성이 커요.</p>
        <div className="flex flex-col items-end gap-1">
          <span className="text-xs text-muted-foreground">첫 메시지 초안</span>
          <p className="rounded-lg rounded-tr-sm bg-bubble-me px-3 py-2 text-[15px] leading-6">
            그때 계속 괜찮다고 했는데, 사실 많이 서운했어. 말 안 하고 혼자 쌓아 둔 건 나도 잘못이었던 것 같아.
          </p>
        </div>
        <PenNote block>답이 없어도 이어서 보내지 않기. 재촉은 상대를 더 물러서게 해요.</PenNote>
      </Paper>
    ),
    explain: (
      <>
        <p>지금 연락해도 괜찮은지, 괜찮다면 어떤 말로 시작할지 두 사람의 패턴에 맞춰 적어요. 다시 만나지 않기로 했다면, 다음 연애에서 같은 고리가 시작될 때 알아차리는 법을 적어요.</p>
        <p className="flex gap-2 rounded-xl bg-muted/70 p-3 text-[14px] leading-6">
          <ShieldCheck className="mt-0.5 size-4 shrink-0 text-primary" strokeWidth={1.75} aria-hidden />
          <span>대화는 <b className="font-semibold">이 기기 안에서</b> 읽고, 이름·연락처는 먼저 가려요. 원문은 서버에 저장하지 않고, 결과도 언제든 지울 수 있어요.</span>
        </p>
      </>
    ),
  },
];

export function SampleTour({ onDone, start = 0 }: { onDone: () => void; start?: number }) {
  const [i, setI] = useState(() => Math.max(0, Math.min(SLIDES.length - 1, start)));
  const touch = useRef<number | null>(null);
  const top = useRef<HTMLDivElement>(null);
  const last = i === SLIDES.length - 1;
  const s = SLIDES[i];

  useEffect(() => { track("tour_step", String(i + 1)); }, [i]);

  const go = (n: number) => {
    setI(Math.max(0, Math.min(SLIDES.length - 1, n)));
    scrollToTopOf();   // 미리 보기가 화면 맨 위에서 시작하므로 페이지 맨 위로
  };
  const finish = (how: "done" | "skip") => { track(how === "done" ? "tour_done" : "tour_skip", String(i + 1)); onDone(); };

  return (
    <div ref={top} className="flex flex-col gap-4 pb-[calc(84px+env(safe-area-inset-bottom))]"
      onTouchStart={(e) => { touch.current = e.touches[0].clientX; }}
      onTouchEnd={(e) => {
        if (touch.current === null) return;
        const dx = e.changedTouches[0].clientX - touch.current;
        touch.current = null;
        if (Math.abs(dx) > 60) go(i + (dx < 0 ? 1 : -1));
      }}>
      <h1 className="sr-only">이별노트는 이렇게 읽어 드려요</h1>
      {/* 진행 표시 + 짧은 안내 (위쪽을 작게 써서 예시가 바로 보이게) */}
      <div className="flex items-center gap-2 pt-1" aria-label={`${SLIDES.length}장 중 ${i + 1}장`}>
        {SLIDES.map((_, n) => (
          <button key={n} type="button" onClick={() => go(n)} aria-label={`${n + 1}장 보기`}
            className={cn("h-1.5 flex-1 rounded-full transition-colors", n <= i ? "bg-primary" : "bg-muted")} />
        ))}
        <span className="pl-1 text-xs tabular-nums text-muted-foreground">{i + 1} / {SLIDES.length}</span>
      </div>
      {i === 0 && <p className="-mt-1 text-[13px] text-muted-foreground">파일을 올리기 전에, 받게 될 리포트를 예시로 먼저 보여 드릴게요</p>}

      <section key={i} className="flex animate-in fade-in slide-in-from-right-4 flex-col gap-3 duration-300" aria-live="polite">
        <div className="flex items-baseline gap-2">
          <span className="font-hand text-[22px] leading-none text-primary">{s.chapter}</span>
          <h2 className="text-[19px] font-semibold">{s.title}</h2>
        </div>
        {s.visual}
        <div className="flex flex-col gap-3 text-[15px] leading-7 text-secondary-foreground">{s.explain}</div>
      </section>

      <div className="fixed inset-x-0 bottom-0 z-40 mx-auto flex max-w-[448px] items-center gap-3 border-t border-border bg-background/95 px-5 pb-[max(12px,env(safe-area-inset-bottom))] pt-3 backdrop-blur md:static md:mx-0 md:max-w-none md:border-0 md:bg-transparent md:p-0 md:backdrop-blur-none">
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
