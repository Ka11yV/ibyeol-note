"use client";

import { useEffect, useState } from "react";

/**
 * 분석을 기다리는 동안 바뀌는 문장. 실제 진행률이 아니라 분위기를 전하는 문장이라
 * 마지막 문장에 닿으면 처음으로 돌아가지 않고 그 자리에 머문다 (끝나지 않았는데 처음부터 다시 하는 것처럼 보이지 않게).
 * 문장이 바뀔 때마다 펜 밑줄이 새로 그어진다 (상담 노트 시그니처). 움직임 줄이기 설정이면 그리지 않는다.
 */
const SUMMARY_LINES = [
  "대화를 천천히 펼쳐 보고 있어요",
  "누가 먼저 말을 걸었는지 세고 있어요",
  "답장 사이의 시간을 재고 있어요",
  "서로에게 기대던 방식을 살피고 있어요",
  "첫인상을 짧게 적고 있어요",
];

const REPORT_LINES = [
  "두 사람의 대화를 처음부터 다시 펼치고 있어요",
  "다정했던 말들을 먼저 모으고 있어요",
  "말 한 마디 한 마디에 밑줄을 긋고 있어요",
  "같은 자리에서 멈췄던 장면들을 찾고 있어요",
  "서로에게 닿지 못한 마음을 읽고 있어요",
  "엇갈림이 시작된 지점을 짚어 보고 있어요",
  "두 사람이 되풀이한 고리를 그려 보고 있어요",
  "대화의 온도를 고트만의 기준으로 재고 있어요",
  "지금 할 수 있는 다음 걸음을 고민하고 있어요",
  "첫 마디를 어떻게 꺼낼지 적어 보고 있어요",
  "노트를 마지막으로 다시 읽고 있어요",
];

const CONFIG = {
  summary: { lines: SUMMARY_LINES, everyMs: 2600, note: "보통 10초 안팎이면 끝나요." },
  report: { lines: REPORT_LINES, everyMs: 8000, note: "보통 1~2분 걸려요. 이 화면을 닫아도 분석은 계속되고, 저장한 링크로 다시 볼 수 있어요." },
} as const;

export function ReadingMessages({ phase }: { phase: keyof typeof CONFIG }) {
  const { lines, everyMs, note } = CONFIG[phase];
  const [i, setI] = useState(0);

  useEffect(() => {
    if (i >= lines.length - 1) return;
    const t = setTimeout(() => setI((n) => n + 1), everyMs);
    return () => clearTimeout(t);
  }, [i, lines.length, everyMs]);

  return (
    <div className="flex flex-col items-center gap-6 py-6 text-center" aria-live="polite">
      <div className="flex min-h-[4.5rem] items-center justify-center">
        <p key={i} className="reading-line relative max-w-[20rem] font-serif text-[22px] leading-[1.5]">
          {lines[i]}
          <svg viewBox="0 0 120 8" preserveAspectRatio="none" aria-hidden
            className="reading-pen pointer-events-none absolute -bottom-2 left-[10%] h-2 w-[80%] overflow-visible">
            <path d="M2 5 C 22 2.5, 38 6.5, 60 4.2 S 98 3, 118 5.5" fill="none"
              stroke="var(--primary)" strokeWidth={1.75} strokeLinecap="round" vectorEffect="non-scaling-stroke" />
          </svg>
        </p>
      </div>
      <div className="flex gap-1.5" aria-hidden>
        {lines.map((_, n) => (
          <span key={n} className={`size-1.5 rounded-full transition-colors duration-500 ${n <= i ? "bg-primary/70" : "bg-foreground/12"}`} />
        ))}
      </div>
      <p className="max-w-[22rem] text-sm leading-6 text-muted-foreground">{note}</p>
    </div>
  );
}
