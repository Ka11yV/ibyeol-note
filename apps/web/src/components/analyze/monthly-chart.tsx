"use client";

import type { MonthlyPoint } from "@reconnect/analyzer";
import {
  CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts";
import { formatMinutes, formatMonth } from "@/lib/format";

const SERIES = [
  { key: "나", color: "var(--series-me)" },
  { key: "상대", color: "var(--series-partner)" },
] as const;

type Metric = "counts" | "medianReplyMin";

/** 축 눈금은 짧게: 0, 30분, 1.5시간 */
const axisMinutes = (v: number) => (v === 0 ? "0" : v < 60 ? `${Math.round(v)}분` : `${+(v / 60).toFixed(1)}시간`);

/**
 * 월별 추이 (나/상대 2계열). 한 차트에 한 지표만 (이중 축 금지).
 * 계열 색은 dataviz 검증 팔레트 슬롯 1·2, 범례 + 툴팁으로 색만으로 구분하지 않게 한다.
 */
export function MonthlyChart({ monthly, metric }: { monthly: MonthlyPoint[]; metric: Metric }) {
  const data = monthly.map((m) => ({
    month: formatMonth(m.month),
    나: m[metric]["나"] ?? null,
    상대: m[metric]["상대"] ?? null,
  }));
  const fmt = (v: number) => (metric === "counts" ? `${v.toLocaleString()}개` : formatMinutes(v));

  return (
    <div className="h-56 w-full">
      <ResponsiveContainer>
        <LineChart data={data} margin={{ top: 8, right: 12, bottom: 0, left: -8 }}>
          <CartesianGrid vertical={false} stroke="var(--border)" />
          <XAxis dataKey="month" tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: "var(--muted-foreground)" }} />
          <YAxis
            tickLine={false} axisLine={false} width={44}
            tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
            tickFormatter={(v: number) => (metric === "counts" ? v.toLocaleString() : axisMinutes(v))}
          />
          <Tooltip
            formatter={(v: number, name: string) => [fmt(v), name]}
            contentStyle={{ borderRadius: 12, borderColor: "var(--border)", fontSize: 12 }}
            labelStyle={{ color: "var(--foreground)", fontWeight: 600 }}
          />
          <Legend verticalAlign="top" align="right" height={24} iconType="circle" iconSize={8}
            wrapperStyle={{ fontSize: 12, color: "var(--foreground)" }} />
          {SERIES.map((s) => (
            <Line
              key={s.key} type="monotone" dataKey={s.key} stroke={s.color} strokeWidth={2}
              dot={{ r: 4, strokeWidth: 2, stroke: "var(--card)", fill: s.color }}
              activeDot={{ r: 5, strokeWidth: 2, stroke: "var(--card)" }}
              connectNulls isAnimationActive={false}
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
