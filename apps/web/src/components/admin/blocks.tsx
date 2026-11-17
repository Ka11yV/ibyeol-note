/**
 * 어드민 화면 조각 (서버에서 그려도 되는 것들): 숫자 카드, 퍼널 막대, 가로 막대, 히트맵.
 * 그래프 라이브러리 없이 HTML로 그려서 휴대폰에서도 가볍게 보인다.
 */
import { cn } from "@/lib/utils";

export const won = (n: number) => `${n.toLocaleString("ko-KR")}원`;
export const pct = (a: number, b?: number) => (b === undefined ? `${Math.round(a * 100)}%` : b ? `${Math.round((a / b) * 100)}%` : "-");
const DEVICE_COLOR = ["#2a78d6", "#eb6834", "#1baf7a"];

export function Card({ title, sub, children, className, action }: { title?: string; sub?: string; children: React.ReactNode; className?: string; action?: React.ReactNode }) {
  return (
    <section className={cn("flex flex-col gap-4 rounded-2xl bg-card p-5 ring-1 ring-border md:p-6", className)}>
      {(title || action) && (
        <div className="flex items-start justify-between gap-3">
          <div className="flex flex-col gap-1">
            {title && <h2 className="text-[16px] font-semibold">{title}</h2>}
            {sub && <p className="text-[13px] leading-5 text-muted-foreground">{sub}</p>}
          </div>
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

export const GAIN = "text-[oklch(0.5_0.13_150)]", LOSS = "text-[oklch(0.55_0.2_27)]";
/** 이익은 초록, 손해는 빨강 (0은 그대로) */
export const signCls = (n: number) => (n > 0 ? GAIN : n < 0 ? LOSS : "");
export const signedWon = (n: number) => `${n > 0 ? "+" : n < 0 ? "−" : ""}${Math.abs(n).toLocaleString("ko-KR")}원`;

export function Kpi({ label, value, delta, format, prevLabel, signed = false, lowerIsBetter = false }: {
  label: string; value: number; delta: number | null; format: "count" | "won" | "pct"; prevLabel: string; signed?: boolean; lowerIsBetter?: boolean;
}) {
  const shown = signed && format === "won" ? signedWon(value) : format === "won" ? won(value) : format === "pct" ? pct(value) : value.toLocaleString("ko-KR");
  const d = delta === null ? "비교할 기록 없음" : format === "pct" ? `${delta >= 0 ? "+" : ""}${Math.round(delta * 1000) / 10}%p` : `${delta >= 0 ? "+" : ""}${Math.round(delta * 100)}%`;
  const up = (delta ?? 1) > 0, flat = delta === 0;
  const good = lowerIsBetter ? !up : up;
  return (
    <div className={cn("flex flex-col gap-1 rounded-2xl bg-card p-4 ring-1 ring-border", signed && value < 0 && "bg-[oklch(0.97_0.02_27)] ring-[oklch(0.55_0.2_27)]/30", signed && value > 0 && "bg-[oklch(0.97_0.03_150)] ring-[oklch(0.5_0.13_150)]/30")}>
      <span className="text-[13px] text-muted-foreground">{label}</span>
      <span className={cn("text-[24px] font-semibold tabular-nums", signed && signCls(value))}>{shown}</span>
      <span className={cn("text-xs tabular-nums", flat ? "text-muted-foreground" : good ? GAIN : LOSS)}>
        {delta === null ? <span className="text-muted-foreground">{d}</span> : <>{flat ? "변화 없음" : `${up ? "▲" : "▼"} ${d.replace(/^[+-]/, "")}`} <span className="text-muted-foreground">vs {prevLabel}</span></>}
      </span>
    </div>
  );
}

export type FStep = { key: string; label: string; n: number };

/** 퍼널: 단계마다 막대(첫 단계 대비)와 '다음 단계로 몇 % 남았나', 가장 큰 구멍은 강조 */
export function Funnel({ steps, tail }: { steps: FStep[]; tail?: { label: string; n: number; note: string } }) {
  const max = steps[0]?.n || 0;
  let worst = -1, rate = 2;
  steps.forEach((s, i) => { if (i && steps[i - 1].n >= 3 && s.n / steps[i - 1].n < rate) { rate = s.n / steps[i - 1].n; worst = i; } });
  return (
    <ol className="flex flex-col">
      {steps.map((s, i) => {
        const prev = i ? steps[i - 1].n : 0;
        return (
          <li key={s.key} className="flex flex-col gap-1.5">
            {i > 0 && (
              <div className={cn("flex items-center gap-2 py-1.5 pl-3 text-xs tabular-nums", i === worst ? "font-semibold text-primary" : "text-muted-foreground")}>
                <span aria-hidden>↓</span>
                {prev ? `${pct(s.n, prev)} 남음 · ${prev - s.n}명 빠짐` : "-"}
                {i === worst && <span className="rounded-full bg-primary/10 px-2 py-0.5">가장 큰 이탈</span>}
              </div>
            )}
            <div className="grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-3 text-[14px]">
              <span>{s.label}</span>
              <span className="tabular-nums"><b className="font-semibold">{s.n.toLocaleString("ko-KR")}</b><span className="text-muted-foreground"> · {pct(s.n, max)}</span></span>
            </div>
            <div className="h-3 overflow-hidden rounded-[4px] bg-muted">
              <div className={cn("h-full rounded-[4px]", i === worst ? "bg-primary" : "bg-foreground/75")} style={{ width: max ? `${Math.max(1, (s.n / max) * 100)}%` : 0 }} />
            </div>
          </li>
        );
      })}
      {tail && (
        <li className="mt-3 flex items-baseline justify-between rounded-xl bg-muted/60 px-4 py-3 text-[14px]">
          <span>{tail.label} <span className="text-xs text-muted-foreground">{tail.note}</span></span>
          <b className="font-semibold tabular-nums">{tail.n}</b>
        </li>
      )}
    </ol>
  );
}

/** 기기별 퍼널 비교: 단계마다 기기 3개의 '첫 단계 대비 %' 막대 */
export function SegmentFunnel({ segments }: { segments: { label: string; steps: FStep[] }[] }) {
  const segs = segments.filter((s) => s.steps[0]?.n > 0);
  if (!segs.length) return <p className="text-sm text-muted-foreground">아직 기록이 없어요</p>;
  const keys = segs[0].steps.map((s) => s.label);
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap gap-4 text-xs">
        {segs.map((s, i) => (
          <span key={s.label} className="flex items-center gap-1.5">
            <span className="h-2.5 w-4 rounded-sm" style={{ background: DEVICE_COLOR[i % 3] }} />{s.label} <span className="text-muted-foreground">({s.steps[0].n}명)</span>
          </span>
        ))}
      </div>
      <ol className="flex flex-col gap-3">
        {keys.map((label, k) => (
          <li key={label} className="flex flex-col gap-1">
            <span className="text-[13px]">{label}</span>
            {segs.map((s, i) => {
              const r = s.steps[0].n ? s.steps[k].n / s.steps[0].n : 0;
              return (
                <div key={s.label} className="grid grid-cols-[1fr_88px] items-center gap-2" title={`${s.label}: ${s.steps[k].n}명 (${pct(r)})`}>
                  <div className="h-2 overflow-hidden rounded-[3px] bg-muted">
                    <div className="h-full rounded-[3px]" style={{ width: `${Math.max(r ? 1 : 0, r * 100)}%`, background: DEVICE_COLOR[i % 3] }} />
                  </div>
                  <span className="text-right text-xs tabular-nums text-muted-foreground">{s.steps[k].n}명 · {pct(r)}</span>
                </div>
              );
            })}
          </li>
        ))}
      </ol>
    </div>
  );
}

/** 가로 막대 목록 (실패 사유, 읽기 깊이 등) */
export function HBars({ items, unit = "", accentFirst = false }: { items: { label: string; n: number; note?: string }[]; unit?: string; accentFirst?: boolean }) {
  const max = Math.max(1, ...items.map((i) => i.n));
  if (!items.length) return <p className="text-sm text-muted-foreground">아직 기록이 없어요</p>;
  return (
    <ul className="flex flex-col gap-2.5">
      {items.map((it, i) => (
        <li key={it.label} className="flex flex-col gap-1">
          <div className="flex items-baseline justify-between gap-3 text-[14px]">
            <span>{it.label}</span>
            <span className="tabular-nums"><b className="font-semibold">{it.n}{unit}</b>{it.note && <span className="text-muted-foreground"> · {it.note}</span>}</span>
          </div>
          <div className="h-2 overflow-hidden rounded-[3px] bg-muted">
            <div className={cn("h-full rounded-[3px]", accentFirst && i === 0 ? "bg-primary" : "bg-foreground/70")} style={{ width: `${(it.n / max) * 100}%` }} />
          </div>
        </li>
      ))}
    </ul>
  );
}

const RAMP = ["#f4f1ed", "#cde2fb", "#9ec5f4", "#6da7ec", "#3987e5", "#256abf", "#184f95"];
const DAYS = ["월", "화", "수", "목", "금", "토", "일"];

/** 요일 × 시간 히트맵 (휴대폰에서는 시간대 막대로) */
export function Heatmap({ grid, label }: { grid: number[][]; label: string }) {
  const max = Math.max(0, ...grid.flat());
  const step = (n: number) => (n === 0 || !max ? RAMP[0] : RAMP[Math.min(RAMP.length - 1, 1 + Math.floor((n / max) * (RAMP.length - 1.001)))]);
  const byHour = Array.from({ length: 24 }, (_, h) => grid.reduce((s, row) => s + row[h], 0));
  const hmax = Math.max(1, ...byHour);
  if (!max) return <p className="text-sm text-muted-foreground">아직 기록이 없어요</p>;
  return (
    <>
      <div className="hidden md:block">
        <div className="grid grid-cols-[28px_repeat(24,minmax(0,1fr))] gap-[3px] text-[11px] text-muted-foreground">
          <span />
          {Array.from({ length: 24 }, (_, h) => <span key={h} className="text-center">{h % 3 === 0 ? h : ""}</span>)}
          {grid.map((row, d) => (
            <div key={d} className="contents">
              <span className="self-center">{DAYS[d]}</span>
              {row.map((n, h) => (
                <span key={h} title={`${DAYS[d]} ${h}시 · ${label} ${n}`} className="aspect-square rounded-[3px]" style={{ background: step(n) }} />
              ))}
            </div>
          ))}
        </div>
        <div className="mt-3 flex items-center gap-2 text-xs text-muted-foreground">
          적음 {RAMP.map((c) => <span key={c} className="size-3 rounded-[2px]" style={{ background: c }} />)} 많음 (최대 {max})
        </div>
      </div>
      <div className="flex h-28 items-end gap-[3px] md:hidden" aria-label={`시간대별 ${label}`}>
        {byHour.map((n, h) => (
          <div key={h} className="flex flex-1 flex-col items-center gap-1" title={`${h}시 · ${n}`}>
            <div className="w-full rounded-t-[3px] bg-[#3987e5]" style={{ height: `${(n / hmax) * 88}px` }} />
            <span className="text-[10px] text-muted-foreground">{h % 6 === 0 ? h : ""}</span>
          </div>
        ))}
      </div>
    </>
  );
}

/** 표 + CSV 내보내기 버튼에 쓰는 작은 표 */
export function MiniTable({ head, rows, align }: { head: string[]; rows: (string | number)[][]; align?: ("l" | "r")[] }) {
  return (
    <div className="-mx-1 overflow-x-auto">
      <table className="w-full min-w-[480px] text-[13px] tabular-nums">
        <thead>
          <tr className="text-left text-xs text-muted-foreground">
            {head.map((h, i) => <th key={h} className={cn("px-1 py-1.5 font-normal", align?.[i] === "r" && "text-right")}>{h}</th>)}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} className="border-t border-border">
              {r.map((c, j) => <td key={j} className={cn("px-1 py-2", align?.[j] === "r" && "text-right")}>{c}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
