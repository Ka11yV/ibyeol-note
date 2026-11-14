import { AlertTriangle, ArrowDown, CheckCircle2, CircleSlash, Clock, Microscope, Sprout } from "lucide-react";
import type { EvidenceT, ReportT } from "@/lib/analysis/schema";
import {
  HORSEMAN_DESC, HORSEMAN_LABEL, KNAPP_STAGES, LIKELIHOOD_LABEL, PHASE_LABEL, REUNION_LABEL, SEVERITY_LABEL,
  TYPE_DESC, TYPE_LABEL, borderlineNote, REUNION_LABEL_REUNITE } from "@/lib/labels";
import { cn } from "@/lib/utils";
import { AttachmentMap } from "./attachment-map";

function Section({ title, sub, children }: { title: string; sub?: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-3">
      <div className="flex flex-col gap-0.5">
        <h2 className="text-lg font-semibold">{title}</h2>
        {sub && <p className="text-sm leading-6 text-muted-foreground">{sub}</p>}
      </div>
      {children}
    </section>
  );
}

function Card({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn("flex flex-col gap-3 rounded-2xl bg-card p-4 ring-1 ring-border", className)}>{children}</div>;
}

/** 근거: 실제 대화 문장(서버가 메시지 번호로 찾아 넣은 원문) + 해석 */
function EvidenceList({ items }: { items: EvidenceT[] }) {
  if (!items.length) return null;
  return (
    <ul className="flex flex-col gap-4">
      {items.map((e, i) => {
        // 예전 결과는 " / "로 이어진 문자열이라 나눠서 보여 준다
        const quotes = e.quotes?.length ? e.quotes : e.quote.split(" / ");
        return (
          <li key={i} className="flex flex-col gap-1.5 border-l-2 border-primary/30 pl-3">
            <span className="text-xs font-medium text-muted-foreground">{e.sender === "나" ? "내가 보낸 메시지" : "상대가 보낸 메시지"}</span>
            <div className="flex flex-col gap-1">
              {quotes.map((q, j) => (
                <q key={j} className="w-fit max-w-full whitespace-pre-line rounded-2xl rounded-tl-sm bg-secondary px-3.5 py-2 text-[15px] leading-6 text-secondary-foreground before:content-none after:content-none">
                  {q}
                </q>
              ))}
            </div>
            <p className="pt-0.5 text-sm leading-6 text-foreground/80">{e.why}</p>
          </li>
        );
      })}
    </ul>
  );
}

function Stat({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="flex flex-col gap-0.5 rounded-2xl bg-card p-3 ring-1 ring-border">
      <span className="text-xs text-muted-foreground">{label}</span>
      <span className="text-lg font-semibold tabular-nums">{value}</span>
      {sub && <span className="text-xs leading-snug text-muted-foreground">{sub}</span>}
    </div>
  );
}

const pct = (v: number | null) => (v === null ? "—" : `${Math.round(v * 100)}%`);

const REUNION_STYLE = {
  good: { icon: CheckCircle2, cls: "bg-[oklch(0.95_0.04_150)] text-[oklch(0.35_0.08_150)]" },
  wait: { icon: Clock, cls: "bg-[oklch(0.95_0.05_80)] text-[oklch(0.38_0.08_70)]" },
  stop: { icon: CircleSlash, cls: "bg-[oklch(0.94_0.04_20)] text-[oklch(0.4_0.12_25)]" },
} as const;

export function ReportView({ report }: { report: ReportT }) {
  if (report.version !== 2) {
    return <Card><p className="text-sm">이전 방식으로 만든 리포트라 지금 화면에서 보여드릴 수 없어요. 새로 분석해 주세요.</p></Card>;
  }
  const m = report.metrics;
  const reuniteMode = report.mode === "reunite";
  const reunion = (reuniteMode ? REUNION_LABEL_REUNITE : REUNION_LABEL)[report.reunion.recommendation];
  const RIcon = REUNION_STYLE[reunion.tone].icon;
  const stageIdx = KNAPP_STAGES.findIndex((s) => s.key === report.relationshipStage.stage);
  const stage = KNAPP_STAGES[stageIdx];
  const horsemenKeys = ["criticism", "contempt", "defensiveness", "stonewalling"] as const;

  return (
    <div className="flex flex-col gap-10">
      <Section title="분석 요약" sub="관찰한 사실을 먼저 정리하고, 그 의미를 관계 심리학 이론으로 해석했어요.">
        <Card>
          <p className="text-[15px] leading-7">{report.formulation.overview}</p>
        </Card>
        <Card>
          <p className="text-sm font-semibold">관찰된 사실</p>
          <ul className="flex flex-col gap-1.5 text-[15px] leading-7">
            {report.formulation.keyObservations.map((o, i) => <li key={i}>· {o}</li>)}
          </ul>
        </Card>
        <Card className="bg-accent/50 ring-0">
          <p className="text-sm font-semibold">어떤 관점으로 봤나요</p>
          <p className="text-[15px] leading-7">{report.formulation.theoreticalLens}</p>
        </Card>
      </Section>

      <Section title="두 사람의 애착 신호" sub="성인 애착이론의 2차원 모델(애착 불안 × 애착 회피)로 봤어요.">
        <Card><AttachmentMap me={report.me.dimensions} partner={report.partner.dimensions} /></Card>
        {(["me", "partner"] as const).map((k) => {
          const g = report[k];
          return (
            <Card key={k}>
              <div className="flex items-baseline justify-between">
                <span className="font-semibold">{k === "me" ? "나" : "상대"} · {TYPE_LABEL[g.primary]} 경향</span>
                <span className="text-xs text-muted-foreground">확신도 {pct(g.confidence)}</span>
              </div>
              <p className="text-xs text-muted-foreground">{TYPE_DESC[g.primary]}</p>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <span className="rounded-xl bg-muted px-3 py-2">애착 불안 <b className="tabular-nums">{pct(g.dimensions.anxiety)}</b></span>
                <span className="rounded-xl bg-muted px-3 py-2">애착 회피 <b className="tabular-nums">{pct(g.dimensions.avoidance)}</b></span>
              </div>
              {borderlineNote(g.dimensions) && <p className="text-xs text-primary">{borderlineNote(g.dimensions)}</p>}
              <p className="text-[15px] leading-7">{g.strategy}</p>
              <EvidenceList items={g.evidence} />
            </Card>
          );
        })}
      </Section>

      <Section title="고트만 관계 연구로 본 대화" sub="존 고트만이 수천 쌍의 커플을 관찰해 찾은 지표들이에요. 수치는 대화 속 말들을 행동별로 분류해 그대로 센 값이에요.">
        <div className="grid grid-cols-2 gap-2">
          <Stat
            label="긍정 : 부정 상호작용"
            value={m.ratio === null ? "부정 없음" : `${m.ratio} : 1`}
            sub="안정적인 관계는 갈등 중에도 약 5 : 1"
          />
          <Stat
            label="상대가 나의 연결 시도에 다가간 비율"
            value={pct(m.bidResponses["상대"].towardRate)}
            sub={`${m.bidResponses["상대"].total}번 중 · 오래가는 커플 약 86%`}
          />
          <Stat
            label="내가 상대의 연결 시도에 다가간 비율"
            value={pct(m.bidResponses["나"].towardRate)}
            sub={`${m.bidResponses["나"].total}번 중`}
          />
          <Stat label="회복 시도" value={`${m.codeCounts["나"].repair_attempt + m.codeCounts["상대"].repair_attempt}번`} sub={`나 ${m.codeCounts["나"].repair_attempt} · 상대 ${m.codeCounts["상대"].repair_attempt}`} />
        </div>
        <Card>
          <p className="text-[15px] leading-7">{report.gottman.interpretation}</p>
        </Card>
        <Card className="px-0">
          <p className="px-4 text-sm font-semibold">관계의 네 가지 독</p>
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-xs text-muted-foreground">
                <th className="py-2 pl-4 text-left font-normal">신호</th>
                <th className="py-2 text-right font-normal">나</th>
                <th className="py-2 pr-4 text-right font-normal">상대</th>
              </tr>
            </thead>
            <tbody>
              {horsemenKeys.map((h) => (
                <tr key={h} className="border-b last:border-0">
                  <th scope="row" className="py-2 pl-4 text-left font-normal">
                    {HORSEMAN_LABEL[h]}
                    <span className="block text-[11px] text-muted-foreground">{HORSEMAN_DESC[h]}</span>
                  </th>
                  <td className="py-2 text-right tabular-nums">{m.horsemen["나"][h]}</td>
                  <td className="py-2 pr-4 text-right tabular-nums">{m.horsemen["상대"][h]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
        {report.gottman.horsemen.map((h, i) => (
          <Card key={i}>
            <div className="flex items-center gap-2">
              <span className="font-semibold">{HORSEMAN_LABEL[h.type]}</span>
              <span className="rounded-full bg-muted px-2 py-0.5 text-[11px] text-muted-foreground">{h.who}</span>
              <span className="rounded-full bg-muted px-2 py-0.5 text-[11px] text-muted-foreground">{SEVERITY_LABEL[h.severity]}</span>
            </div>
            <p className="text-[15px] leading-7">{h.interpretation}</p>
            <EvidenceList items={h.evidence} />
          </Card>
        ))}
        <Card>
          <p className="text-sm font-semibold">연결 시도와 반응</p>
          <p className="text-[15px] leading-7">{report.gottman.bids}</p>
          <p className="text-sm font-semibold">회복 시도</p>
          <p className="text-[15px] leading-7">{report.gottman.repair}</p>
        </Card>
      </Section>

      <Section title={`반복된 고리: ${report.dynamic.name}`} sub="정서중심치료(EFT)에서는 한 사람이 아니라 이 고리 자체를 문제로 봐요.">
        <ol className="flex flex-col items-stretch gap-1">
          {report.dynamic.cycle.map((c, i) => (
            <li key={i} className="flex flex-col items-center gap-1">
              <span className="w-full rounded-2xl bg-secondary/70 px-4 py-2.5 text-center text-sm text-secondary-foreground">{c}</span>
              {i < report.dynamic.cycle.length - 1 && <ArrowDown className="size-4 text-muted-foreground" aria-hidden />}
            </li>
          ))}
        </ol>
        <p className="text-center text-[11px] text-muted-foreground">↻ 마지막 단계가 다시 첫 단계를 불러와요</p>
        <Card>
          <p className="text-[15px] leading-7">{report.dynamic.description}</p>
          <EvidenceList items={report.dynamic.evidence} />
        </Card>
      </Section>

      {stage && (
        <Section title="지금 관계는 어디쯤일까" sub="Knapp의 관계 단계 모델: 가까워지는 5단계와 멀어지는 5단계">
          <Card>
            <div className="grid grid-cols-10 gap-1" aria-hidden>
              {KNAPP_STAGES.map((s, i) => (
                <span key={s.key} className={cn("h-2 rounded-full", i === stageIdx ? "bg-primary" : i < 5 ? "bg-muted" : "bg-muted/60")} />
              ))}
            </div>
            <div className="flex justify-between text-[10px] text-muted-foreground"><span>가까워지는 단계</span><span>멀어지는 단계</span></div>
            <p className="font-semibold">{stageIdx + 1}단계 · {stage.label}</p>
            <p className="text-xs text-muted-foreground">{stage.desc}</p>
            <p className="text-[15px] leading-7">{report.relationshipStage.explanation}</p>
          </Card>
        </Section>
      )}

      {report.timeline.length > 0 && (
        <Section title="시간에 따른 변화">
          <ol className="relative flex flex-col gap-4 border-l-2 border-border pl-5">
            {report.timeline.map((t, i) => (
              <li key={i} className="relative flex flex-col gap-1">
                <span className="absolute -left-[27px] top-1 size-3 rounded-full border-2 border-card bg-primary" aria-hidden />
                <span className="flex items-center gap-2 text-xs text-muted-foreground">
                  {t.period}
                  <span className="rounded-full bg-secondary px-2 py-0.5 text-[11px] text-secondary-foreground">{PHASE_LABEL[t.phase]}</span>
                </span>
                <p className="text-[15px] leading-7">{t.note}</p>
              </li>
            ))}
          </ol>
        </Section>
      )}

      {report.breakupHypotheses.length > 0 && (
        <Section title="멀어진 이유, 이렇게 짐작해요" sub="대화만 보고 세운 가설이라 실제와 다를 수 있어요.">
          <ul className="flex flex-col gap-2">
            {report.breakupHypotheses.map((h, i) => (
              <li key={i} className="flex flex-col gap-1.5 rounded-2xl bg-card p-4 ring-1 ring-border">
                <span className="w-fit rounded-full bg-muted px-2 py-0.5 text-[11px] text-muted-foreground">{LIKELIHOOD_LABEL[h.likelihood]}</span>
                <p className="text-[15px] leading-7">{h.hypothesis}</p>
                <p className="text-xs text-muted-foreground">근거: {h.theoryBasis}</p>
              </li>
            ))}
          </ul>
        </Section>
      )}

      <Section title={reuniteMode ? "다시 만나기 위해" : "다시 만나는 것에 대해"}>
        <div className={cn("flex items-center gap-3 rounded-2xl p-4", REUNION_STYLE[reunion.tone].cls)}>
          <RIcon className="size-5 shrink-0" aria-hidden />
          <p className="font-semibold">{reunion.title}</p>
        </div>
        <p className="text-[15px] leading-7">{report.reunion.reasoning}</p>
        {report.reunion.positiveSignals.length > 0 && (
          <Card>
            <p className="flex items-center gap-1.5 text-sm font-semibold"><Sprout className="size-4" aria-hidden />희망적인 신호</p>
            <ul className="flex flex-col gap-1.5 text-sm">{report.reunion.positiveSignals.map((s, i) => <li key={i}>· {s}</li>)}</ul>
          </Card>
        )}
        {report.reunion.redFlags.length > 0 && (
          <Card>
            <p className="flex items-center gap-1.5 text-sm font-semibold"><AlertTriangle className="size-4" aria-hidden />{reuniteMode ? "재회를 위해 넘어야 할 과제" : "조심해야 할 신호"}</p>
            <ul className="flex flex-col gap-1.5 text-sm">{report.reunion.redFlags.map((s, i) => <li key={i}>· {s}</li>)}</ul>
          </Card>
        )}
      </Section>

      <Section title="다음 걸음">
        <ol className="flex flex-col gap-3">
          {report.actionPlan.map((a) => (
            <li key={a.step} className="flex gap-3 rounded-2xl bg-card p-4 ring-1 ring-border">
              <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground">{a.step}</span>
              <div className="flex flex-col gap-1">
                <p className="font-semibold">{a.title}</p>
                <p className="text-xs text-primary">{a.timing}</p>
                <p className="text-[15px] leading-7">{a.detail}</p>
                <p className="text-sm leading-6 text-muted-foreground">왜 도움이 되나요: {a.rationale}</p>
              </div>
            </li>
          ))}
        </ol>
      </Section>

      {report.firstMessage && (
        <Section title="언젠가 연락한다면" sub="지금 바로 보내라는 뜻이 아니에요. 위의 시간을 충분히 가진 뒤에 참고해 주세요.">
          <Card>
            <p className="ml-auto max-w-[90%] rounded-2xl rounded-tr-sm bg-[#fee500]/80 px-3 py-2 text-[15px] leading-7 text-[#3c1e1e]">{report.firstMessage.draft}</p>
            <p className="text-[15px] leading-7 text-muted-foreground">{report.firstMessage.whyItWorks}</p>
            {report.firstMessage.avoid.length > 0 && (
              <div className="flex flex-col gap-1.5">
                <p className="text-sm font-semibold">피해야 할 것</p>
                <ul className="flex flex-col gap-1 text-sm">{report.firstMessage.avoid.map((s, i) => <li key={i}>· {s}</li>)}</ul>
              </div>
            )}
          </Card>
        </Section>
      )}

      {!report.firstMessage && (
        <Section title="언젠가 연락한다면">
          <Card>
            <p className="text-[15px] leading-7">
              {report.reunion.recommendation === "not_recommended"
                ? "이번 분석에서는 다시 연락하는 것을 권하지 않아서 첫 메시지 초안을 드리지 않았어요. 위의 판단 이유와 나를 위한 계획을 먼저 봐 주세요."
                : "이번 분석에서는 첫 메시지 초안이 만들어지지 않았어요. 지금은 위의 계획대로 시간을 가지는 데 집중해 주세요."}
            </p>
          </Card>
        </Section>
      )}

      {report.selfGrowth.length > 0 && (
        <Section title="나를 위해 돌아볼 점" sub="누구의 잘못을 따지려는 게 아니에요.">
          <ul className="flex flex-col gap-2">
            {report.selfGrowth.map((s, i) => <li key={i} className="rounded-2xl bg-accent/60 p-4 text-[15px] leading-7">{s}</li>)}
          </ul>
        </Section>
      )}

      <Section title="이 분석의 방법과 한계">
        <Card>
          <p className="flex items-center gap-1.5 text-sm font-semibold"><Microscope className="size-4" aria-hidden />어떻게 분석했나요</p>
          <p className="text-[15px] leading-7 text-muted-foreground">
            보내 주신 대화 중 {m.totalMessages}개 메시지를 애착이론·고트만 연구 등에 근거한 20가지 행동 기준으로 하나씩 분류했고({m.codedMessages}개에 해당 행동이 있었어요),
            그 결과를 센 수치와 전체 대화 통계를 바탕으로 AI가 해석했어요. 인용된 문장은 모두 실제 대화에서 그대로 가져왔어요.
          </p>
          <p className="text-sm font-semibold">한계</p>
          <ul className="flex flex-col gap-1.5 text-sm text-muted-foreground">{report.limitations.map((l, i) => <li key={i}>· {l}</li>)}</ul>
        </Card>
      </Section>
    </div>
  );
}
