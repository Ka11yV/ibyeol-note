"use client";

import { useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

/*
 * 카톡에서 메일로 대화 보내기 — 실제 화면 사진(public/guide, 개인정보는 흐리게 처리)에 펜 표시를 얹은 슬라이드.
 * 표시는 사진 좌표(600×1301) 기준 SVG로 그려 화면 크기와 상관없이 같은 자리에 붙는다.
 * 사진을 새로 찍으면 아래 좌표만 고치면 된다.
 */
const W = 600, H = 1301;

/** 손으로 그은 듯한 밑줄 (x1~x2, 높이 y) */
const underline = (x1: number, x2: number, y: number) => {
  const w = x2 - x1;
  return `M${x1} ${y} C ${x1 + w * 0.18} ${y - 5}, ${x1 + w * 0.32} ${y + 6}, ${x1 + w * 0.5} ${y + 1} S ${x1 + w * 0.82} ${y - 4}, ${x2} ${y + 3}`;
};
/** 손으로 두른 동그라미 (중심 cx,cy, 반지름 r) — 끝이 살짝 겹친다 */
const circle = (cx: number, cy: number, r: number) =>
  `M${cx - r * 0.9} ${cy + r * 0.25} C ${cx - r * 1.05} ${cy - r * 0.7}, ${cx - r * 0.1} ${cy - r * 1.1}, ${cx + r * 0.55} ${cy - r * 0.95}
   C ${cx + r * 1.15} ${cy - r * 0.7}, ${cx + r * 1.1} ${cy + r * 0.6}, ${cx + r * 0.45} ${cy + r * 0.98}
   C ${cx - r * 0.25} ${cy + r * 1.2}, ${cx - r * 1.05} ${cy + r * 0.75}, ${cx - r * 0.8} ${cy - r * 0.15}`;

export interface Step { src: string; alt: string; title: string; text: string; marks: string[] }

const STEPS: Step[] = [
  {
    src: "/guide/email-step1.webp", alt: "카톡 대화방 메뉴 화면, 오른쪽 위 톱니바퀴(설정)에 표시",
    title: "대화방 메뉴에서 설정", text: "보낼 대화방 오른쪽 위 ☰ 메뉴를 누르고, 톱니바퀴(설정)를 눌러요.",
    marks: [circle(542, 124, 46)],
  },
  {
    src: "/guide/email-step2.webp", alt: "채팅방 설정 화면, 대화 내용 내보내기에 밑줄",
    title: "대화 내용 내보내기", text: "채팅방 설정 맨 아래의 '대화 내용 내보내기'를 눌러요.",
    marks: [underline(22, 224, 1066)],
  },
  {
    src: "/guide/email-step3.webp", alt: "대화 내용 내보내기 화면, 텍스트 메시지만 보내기에 밑줄",
    title: "텍스트 메시지만 보내기", text: "'텍스트 메시지만 보내기'를 고르면 메일 앱이 열려요.",
    marks: [underline(22, 266, 250)],
  },
  {
    src: "/guide/email-step4.webp", alt: "메일 작성 화면, 받는 사람 칸에 밑줄, 보내기 버튼에 표시",
    title: "받는 사람에 주소 붙여 넣고 보내기", text: "받는 사람 칸에 위에서 복사한 주소를 붙여 넣고, 오른쪽 위 ↑ 버튼으로 보내요.",
    marks: [underline(22, 578, 338), circle(541, 163, 44)],
  },
];

export function EmailGuide() {
  return <ShotGuide steps={STEPS} label="카톡에서 메일로 보내는 방법" title="보내는 방법"
    note="안드로이드도 순서는 같아요. 메뉴 위치는 버전에 따라 조금 다를 수 있어요." />;
}

/** 아이폰 카톡에서 '도큐먼트로 저장'한 대화를 파일로 올리는 방법 (사진은 public/guide/upload-step*, 이름은 흐리게) */
const UPLOAD_STEPS: Step[] = [
  {
    src: "/guide/upload-step1.webp", alt: "카톡 대화방 화면, 오른쪽 위 ☰ 메뉴에 표시",
    title: "대화방에서 ☰ 메뉴", text: "분석할 대화방에 들어가 오른쪽 위 ☰ 메뉴를 눌러요.",
    marks: [circle(538, 124, 40)],
  },
  {
    src: "/guide/upload-step2.webp", alt: "대화방 메뉴 화면, 오른쪽 위 톱니바퀴(설정)에 표시",
    title: "톱니바퀴(설정)", text: "오른쪽 위 톱니바퀴를 눌러 채팅방 설정으로 가요.",
    marks: [circle(542, 124, 44)],
  },
  {
    src: "/guide/upload-step3.webp", alt: "채팅방 설정 화면, 대화 내용 내보내기에 밑줄",
    title: "대화 내용 내보내기", text: "맨 아래 '대화 내용 내보내기'를 눌러요.",
    marks: [underline(22, 220, 1060)],
  },
  {
    src: "/guide/upload-step4.webp", alt: "대화 내용 내보내기 화면, 모든 메시지 도큐먼트로 저장하기에 밑줄",
    title: "모든 메시지 도큐먼트로 저장하기", text: "zip 파일이 휴대폰 '파일' 앱에 저장돼요. 사진·동영상이 같이 담겨도 대화 글만 읽어요.",
    marks: [underline(22, 362, 452)],
  },
];

export function UploadGuide() {
  return <ShotGuide steps={UPLOAD_STEPS} label="카톡 대화를 파일로 저장하는 방법" title="저장하는 방법 (아이폰)"
    note="저장한 다음 위의 '파일 선택하기'를 눌러 '파일' 앱의 KakaoTalk zip 파일을 통째로 골라요. 압축이 풀린 폴더라면 안의 .txt 파일을 모두 골라요." />;
}

function ShotGuide({ steps: STEPS, label, title, note }: { steps: Step[]; label: string; title: string; note: string }) {
  const track = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);

  // scrollIntoView는 페이지 전체까지 옆으로 밀어 버려서, 슬라이드 줄 안에서만 움직인다
  const go = (i: number) => {
    const t = track.current;
    const el = t?.children[i] as HTMLElement | undefined;
    if (!t || !el) return;
    t.scrollTo({ left: el.offsetLeft - t.offsetLeft - parseFloat(getComputedStyle(t).paddingLeft), behavior: "smooth" });
  };
  const onScroll = () => {
    const t = track.current;
    if (!t) return;
    const slide = (t.children[0] as HTMLElement | undefined)?.offsetWidth ?? 1;
    setIndex(Math.min(STEPS.length - 1, Math.round(t.scrollLeft / (slide + 16))));
  };

  return (
    <section className="flex flex-col gap-4" aria-roledescription="carousel" aria-label={label}>
      <div className="flex items-baseline justify-between">
        <h2 className="font-serif text-[22px]">{title}</h2>
        <span className="text-sm tabular-nums text-muted-foreground">{index + 1} / {STEPS.length}</span>
      </div>

      <div className="relative">
        <div
          ref={track}
          onScroll={onScroll}
          className="-mx-5 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-px-5 px-5 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {STEPS.map((s, i) => (
            <figure key={s.src} className="flex w-[74%] max-w-[280px] shrink-0 snap-start flex-col gap-3" aria-label={`${i + 1}단계`}>
              <div className="relative overflow-hidden rounded-[28px] bg-card ring-1 ring-border shadow-[0_8px_24px_-14px_oklch(0.25_0.012_50/25%)]">
                {/* eslint-disable-next-line @next/next/no-img-element -- 작은 정적 webp, 최적화 서버 불필요 */}
                <img src={s.src} alt={s.alt} width={W} height={H} loading={i === 0 ? "eager" : "lazy"} className="block h-auto w-full" />
                <svg viewBox={`0 0 ${W} ${H}`} className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden>
                  {s.marks.map((d, j) => (
                    <path key={j} d={d} fill="none" stroke="var(--primary)" strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" opacity={0.9} />
                  ))}
                </svg>
              </div>
              <figcaption className="flex gap-3">
                <span className="font-serif text-lg leading-6 tabular-nums text-primary">{i + 1}</span>
                <span className="flex flex-col gap-0.5">
                  <span className="text-[15px] font-medium leading-6">{s.title}</span>
                  <span className="text-sm leading-6 text-muted-foreground">{s.text}</span>
                </span>
              </figcaption>
            </figure>
          ))}
        </div>

        {/* 데스크톱: 화살표 버튼 */}
        <button type="button" onClick={() => go(Math.max(0, index - 1))} disabled={index === 0} aria-label="이전 단계"
          className="absolute left-0 top-[38%] hidden size-9 -translate-x-1/2 items-center justify-center rounded-full bg-card ring-1 ring-border disabled:opacity-0 md:flex">
          <ChevronLeft className="size-4" aria-hidden />
        </button>
        <button type="button" onClick={() => go(Math.min(STEPS.length - 1, index + 1))} disabled={index === STEPS.length - 1} aria-label="다음 단계"
          className="absolute right-0 top-[38%] hidden size-9 translate-x-1/2 items-center justify-center rounded-full bg-card ring-1 ring-border disabled:opacity-0 md:flex">
          <ChevronRight className="size-4" aria-hidden />
        </button>
      </div>

      <div className="flex justify-center gap-1.5" role="tablist" aria-label="단계 선택">
        {STEPS.map((s, i) => (
          <button key={s.src} type="button" role="tab" aria-selected={i === index} aria-label={`${i + 1}단계`} onClick={() => go(i)}
            className={cn("h-1.5 rounded-full transition-all", i === index ? "w-5 bg-primary/80" : "w-1.5 bg-foreground/15")} />
        ))}
      </div>
      <p className="text-xs leading-5 text-muted-foreground">{note}</p>
    </section>
  );
}
