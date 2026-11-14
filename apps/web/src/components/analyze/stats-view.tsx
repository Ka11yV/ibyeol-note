"use client";

import type { ChatStats, PersonStats } from "@reconnect/analyzer";
import { TrendingDown } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { formatDate, formatMinutes, pct } from "@/lib/format";
import { MonthlyChart } from "./monthly-chart";

const ROWS: { label: string; hint?: string; value: (p: PersonStats) => string }[] = [
  { label: "보낸 메시지", value: (p) => `${p.messages.toLocaleString()}개` },
  { label: "먼저 말 건 비율", hint: "6시간 넘게 쉬었다가 대화를 다시 연 쪽", value: (p) => pct(p.initiationRate) },
  { label: "답장 시간 (중앙값)", value: (p) => formatMinutes(p.medianReplyMin) },
  { label: "대화의 마지막 말", hint: "답 없이 대화가 끝난 비율", value: (p) => pct(p.lastWordRate) },
  { label: "답 없이 3번 이상 연달아", value: (p) => `${p.doubleTextBursts}번` },
  { label: "평균 글자 수", value: (p) => `${p.avgLength}자` },
  { label: "질문 비율", value: (p) => pct(p.questionRate) },
  { label: "애정 표현", value: (p) => `${p.affection}번` },
  { label: "사과", value: (p) => `${p.apology}번` },
  { label: "서운함·갈등 표현", value: (p) => `${p.conflict}번` },
  { label: "새벽(0~5시) 메시지", value: (p) => pct(p.lateNightRate) },
];

function Dot({ who }: { who: "나" | "상대" }) {
  return (
    <span
      aria-hidden
      className="inline-block size-2 rounded-full"
      style={{ background: who === "나" ? "var(--series-me)" : "var(--series-partner)" }}
    />
  );
}

export function StatsView({ stats }: { stats: ChatStats }) {
  const me = stats.people["나"], partner = stats.people["상대"];

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-3 gap-2">
        {[
          { label: "기간", value: `${stats.range.days.toLocaleString()}일`, sub: `${formatDate(stats.range.start)} ~` },
          { label: "메시지", value: stats.totalMessages.toLocaleString(), sub: "전체" },
          { label: "대화", value: stats.sessions.toLocaleString(), sub: "번 이어졌어요" },
        ].map((t) => (
          <div key={t.label} className="flex flex-col gap-0.5 rounded-2xl bg-card p-3 ring-1 ring-border">
            <span className="text-xs text-muted-foreground">{t.label}</span>
            <span className="text-lg font-semibold tabular-nums">{t.value}</span>
            <span className="truncate text-[11px] text-muted-foreground">{t.sub}</span>
          </div>
        ))}
      </div>

      {stats.coolingSignals.length > 0 && (
        <Card className="bg-accent/60">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <TrendingDown className="size-4 text-accent-foreground" aria-hidden />
              최근에 달라진 점
            </CardTitle>
            <CardDescription>대화 초반과 최근 두 달을 비교했어요.</CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="flex flex-col gap-1.5 text-sm">
              {stats.coolingSignals.map((s) => <li key={s}>· {s}</li>)}
            </ul>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="text-base">월별 메시지 수</CardTitle>
        </CardHeader>
        <CardContent><MonthlyChart monthly={stats.monthly} metric="counts" /></CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">월별 답장 시간 (중앙값)</CardTitle>
          <CardDescription>24시간이 넘은 답장은 빼고 계산했어요.</CardDescription>
        </CardHeader>
        <CardContent><MonthlyChart monthly={stats.monthly} metric="medianReplyMin" /></CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">두 사람 비교</CardTitle>
        </CardHeader>
        <CardContent className="px-0">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-xs text-muted-foreground">
                <th className="py-2 pl-6 text-left font-normal">지표</th>
                <th className="py-2 text-right font-normal"><span className="inline-flex items-center gap-1.5"><Dot who="나" />나</span></th>
                <th className="py-2 pr-6 text-right font-normal"><span className="inline-flex items-center gap-1.5"><Dot who="상대" />상대</span></th>
              </tr>
            </thead>
            <tbody>
              {ROWS.map((r) => (
                <tr key={r.label} className="border-b last:border-0">
                  <th scope="row" className="py-2.5 pl-6 text-left font-normal">
                    {r.label}
                    {r.hint && <span className="block text-[11px] text-muted-foreground">{r.hint}</span>}
                  </th>
                  <td className="py-2.5 text-right tabular-nums">{r.value(me)}</td>
                  <td className="py-2.5 pr-6 text-right tabular-nums">{r.value(partner)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}
