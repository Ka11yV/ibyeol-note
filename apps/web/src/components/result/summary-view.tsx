import type { SummaryT } from "@/lib/analysis/schema";
import { borderlineNote, TYPE_DESC, TYPE_LABEL } from "@/lib/labels";

type Dims = { anxiety: number; avoidance: number };

export function SummaryView({ summary, dimensions }: { summary: SummaryT; dimensions?: { me: Dims; partner: Dims } | null }) {
  return (
    <section className="flex flex-col gap-4">
      <h1 className="text-2xl font-semibold leading-snug">{summary.headline}</h1>
      <div className="grid grid-cols-2 gap-2">
        {(["me", "partner"] as const).map((k) => {
          const g = summary[k];
          const d = dimensions?.[k];
          const note = d ? borderlineNote(d) : null;
          return (
            <div key={k} className="flex flex-col gap-1 rounded-2xl bg-card p-4 ring-1 ring-border">
              <span className="text-xs text-muted-foreground">{k === "me" ? "나" : "상대"}</span>
              <span className="text-lg font-semibold">{TYPE_LABEL[g.primary]} 경향</span>
              <span className="text-xs leading-snug text-muted-foreground">{TYPE_DESC[g.primary]}</span>
              {d && (
                <span className="pt-1 text-xs tabular-nums">
                  불안 <b>{Math.round(d.anxiety * 100)}%</b> · 회피 <b>{Math.round(d.avoidance * 100)}%</b>
                </span>
              )}
              {note && <span className="text-[11px] leading-snug text-primary">{note}</span>}
              <span className="pt-1 text-[11px] text-muted-foreground">확신도 {Math.round(g.confidence * 100)}%</span>
            </div>
          );
        })}
      </div>
      <ol className="flex flex-col gap-2">
        {summary.keyFindings.map((f, i) => (
          <li key={i} className="flex gap-3 rounded-2xl bg-secondary/70 p-4 text-sm leading-relaxed text-secondary-foreground">
            <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-card text-xs font-semibold text-primary">
              {i + 1}
            </span>
            <span>{f}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}
