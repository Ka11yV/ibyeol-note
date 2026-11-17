"use client";

/**
 * 어드민 그래프. 색은 검증한 범주 팔레트(파랑·주황·청록·노랑)를 고정 순서로, 강조 하나는 장밋빛.
 * 축·격자는 옅게, 선 2px, 막대 끝 4px 둥글게. 모든 값은 마우스를 올리면 보이고, 같은 숫자는 표에도 있다.
 */
import { Bar, BarChart, CartesianGrid, Cell, Legend, Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

export const SERIES = ["#2a78d6", "#eb6834", "#1baf7a", "#eda100"] as const;
export const OTHER = "#b9b2ab";
export const ACCENT = "#a3434d";
const GRID = "#ece8e3", AXIS = "#8c847e";

const axis = { stroke: AXIS, fontSize: 12, tickLine: false, axisLine: false } as const;
const tip = {
  contentStyle: { borderRadius: 12, border: "1px solid #e6e1db", boxShadow: "0 6px 20px -10px rgb(0 0 0 / 0.25)", fontSize: 13 },
  labelStyle: { color: "#2b2522", fontWeight: 600, marginBottom: 4 },
  cursor: { stroke: "#d8d2cb", strokeWidth: 1 },
};
const legend = { iconType: "plainline" as const, wrapperStyle: { fontSize: 12, paddingTop: 8 } };
const won = (n: number) => `${n.toLocaleString("ko-KR")}원`;

/** 날짜별 방문·분석·타로 (같은 단위의 숫자만 한 축에) */
export function TrendChart({ data }: { data: { label: string; 방문: number | null; 분석: number; 타로: number }[] }) {
  return (
    <div className="h-[260px] w-full md:h-[300px]">
      <ResponsiveContainer>
        <LineChart data={data} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
          <CartesianGrid stroke={GRID} vertical={false} />
          <XAxis dataKey="label" {...axis} minTickGap={16} />
          <YAxis {...axis} allowDecimals={false} width={44} />
          <Tooltip {...tip} />
          <Legend {...legend} />
          {(["방문", "분석", "타로"] as const).map((k, i) => (
            <Line key={k} type="monotone" dataKey={k} stroke={SERIES[i]} strokeWidth={2} dot={false} activeDot={{ r: 4, strokeWidth: 2, stroke: "#fff" }} />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

/** 날짜별 매출 막대 (결제 건수는 툴팁에) */
export function RevenueChart({ data }: { data: { label: string; 매출: number; 결제: number }[] }) {
  return (
    <div className="h-[200px] w-full md:h-[220px]">
      <ResponsiveContainer>
        <BarChart data={data} margin={{ top: 8, right: 8, left: -4, bottom: 0 }}>
          <CartesianGrid stroke={GRID} vertical={false} />
          <XAxis dataKey="label" {...axis} minTickGap={16} />
          <YAxis {...axis} width={56} tickFormatter={(v: number) => (v >= 10000 ? `${Math.round(v / 1000)}k` : String(v))} />
          <Tooltip {...tip} cursor={{ fill: "#f4f1ed" }}
            formatter={(v, _n, item) => [`${won(Number(v))} · ${(item.payload as { 결제: number }).결제}건`, "매출"]} />
          <Bar dataKey="매출" fill={ACCENT} radius={[4, 4, 0, 0]} maxBarSize={28} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export const GAIN_HEX = "#2f8f4e", LOSS_HEX = "#d1453b";

/** 날짜별 순이익 (매출 − AI 비용): 이익은 초록, 손해는 빨강 막대 */
export function ProfitChart({ data }: { data: { label: string; 매출: number; 비용: number; 순이익: number }[] }) {
  const sw = (n: number) => `${n > 0 ? "+" : n < 0 ? "−" : ""}${Math.abs(Math.round(n)).toLocaleString("ko-KR")}원`;
  return (
    <div className="h-[220px] w-full md:h-[240px]">
      <ResponsiveContainer>
        <BarChart data={data} margin={{ top: 8, right: 8, left: -4, bottom: 0 }}>
          <CartesianGrid stroke={GRID} vertical={false} />
          <XAxis dataKey="label" {...axis} minTickGap={16} />
          <YAxis {...axis} width={56} tickFormatter={(v: number) => (Math.abs(v) >= 10000 ? `${Math.round(v / 1000)}k` : String(Math.round(v)))} />
          <ReferenceLine y={0} stroke="#bdb6af" />
          <Tooltip {...tip} cursor={{ fill: "#f4f1ed" }}
            formatter={(v, _n, item) => {
              const p = item.payload as { 매출: number; 비용: number };
              return [`${sw(Number(v))} (매출 ${p.매출.toLocaleString("ko-KR")} − AI ${p.비용.toLocaleString("ko-KR")})`, "순이익"];
            }} />
          <Bar dataKey="순이익" radius={4} maxBarSize={28}>
            {data.map((d, i) => <Cell key={i} fill={d.순이익 >= 0 ? GAIN_HEX : LOSS_HEX} />)}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

/** 날짜별 방문을 유입 경로로 쌓은 막대 */
export function SourcesChart({ data, series }: { data: Record<string, string | number>[]; series: string[] }) {
  return (
    <div className="h-[240px] w-full md:h-[280px]">
      <ResponsiveContainer>
        <BarChart data={data} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
          <CartesianGrid stroke={GRID} vertical={false} />
          <XAxis dataKey="label" {...axis} minTickGap={16} />
          <YAxis {...axis} allowDecimals={false} width={44} />
          <Tooltip {...tip} cursor={{ fill: "#f4f1ed" }} />
          <Legend {...legend} iconType="square" />
          {series.map((s, i) => (
            <Bar key={s} dataKey={s} stackId="a" fill={s === "그 밖" ? OTHER : SERIES[i % SERIES.length]} maxBarSize={28}
              radius={i === series.length - 1 ? [4, 4, 0, 0] : 0} stroke="#fff" strokeWidth={1} />
          ))}
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

/** 하나의 비율을 날짜별로 (예: 분석 실패율) */
export function RateLine({ data, dataKey, label, color = ACCENT, pct = true, domain }: {
  data: Record<string, string | number | null>[]; dataKey: string; label: string; color?: string; pct?: boolean; domain?: [number, number];
}) {
  return (
    <div className="h-[200px] w-full">
      <ResponsiveContainer>
        <LineChart data={data} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
          <CartesianGrid stroke={GRID} vertical={false} />
          <XAxis dataKey="label" {...axis} minTickGap={16} />
          <YAxis {...axis} width={44} domain={domain ?? (pct ? [0, 1] : ["auto", "auto"])} tickFormatter={(v: number) => (pct ? `${Math.round(v * 100)}%` : String(v))} />
          <Tooltip {...tip} formatter={(v) => [pct ? `${Math.round(Number(v) * 100)}%` : String(v), label]} />
          <Line type="monotone" dataKey={dataKey} name={label} stroke={color} strokeWidth={2} dot={{ r: 2.5, fill: color }} connectNulls />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
