import type { SummaryT } from "@/lib/analysis/schema";
import { borderlineNote, TYPE_DESC, TYPE_LABEL } from "@/lib/labels";

type Dims = { anxiety: number; avoidance: number };

export function SummaryView({ summary, dimensions }: { summary: SummaryT; dimensions?: { me: Dims; partner: Dims } | null }) {
  return (
    <section className="flex flex-col gap-6">
      <h1 className="font-serif text-[28px] leading-[1.4]">{summary.headline}</h1>
      <div className="grid grid-cols-2 overflow-hidden rounded-xl bg-card ring-1 ring-border">
        {(["me", "partner"] as const).map((k) => {
          const g = summary[k];
          const d = dimensions?.[k];
          const note = d ? borderlineNote(d) : null;
          return (
            <div key={k} className={`flex flex-col gap-1.5 p-4 ${k === "partner" ? "border-l border-border" : ""}`}>
              <span className="flex items-center gap-1.5 text-sm text-muted-foreground">
                <span className={`size-2 rounded-full ${k === "me" ? "bg-series-me" : "bg-series-partner"}`} aria-hidden />
                {k === "me" ? "나" : "상대"}
              </span>
              <span className="font-serif text-xl">{TYPE_LABEL[g.primary]} 경향</span>
              <span className="text-sm leading-5 text-muted-foreground">{TYPE_DESC[g.primary]}</span>
              {d && (
                <span className="pt-1 text-sm tabular-nums">
                  불안 {Math.round(d.anxiety * 100)}% · 회피 {Math.round(d.avoidance * 100)}%
                </span>
              )}
              {note && <span className="text-xs leading-5 text-muted-foreground">{note}</span>}
              <span className="text-xs text-muted-foreground tabular-nums">확신도 {Math.round(g.confidence * 100)}%</span>
            </div>
          );
        })}
      </div>
      <ol className="flex flex-col gap-4">
        {summary.keyFindings.map((f, i) => (
          <li key={i} className="flex gap-3 text-[15px] leading-7">
            <span className="w-4 shrink-0 pt-px font-serif text-muted-foreground tabular-nums">{i + 1}</span>
            <span>{f}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}
