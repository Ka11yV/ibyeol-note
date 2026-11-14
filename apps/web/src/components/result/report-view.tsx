import { AlertTriangle, ArrowDown, CheckCircle2, CircleSlash, Clock, Sprout } from "lucide-react";
import type { EvidenceT, ReportT } from "@/lib/analysis/schema";
import {
  HORSEMAN_DESC, HORSEMAN_LABEL, KNAPP_STAGES, LIKELIHOOD_LABEL, PHASE_LABEL, REUNION_LABEL, REUNION_LABEL_REUNITE,
  SEVERITY_LABEL, TYPE_DESC, TYPE_LABEL, borderlineNote,
} from "@/lib/labels";
import { cn } from "@/lib/utils";
import { AttachmentMap } from "./attachment-map";

/*
 * 글씨 단계: 12 메타 · 14 보조 · 15 본문 · 18 섹션 제목 · 24 페이지 제목. 굵기 400/500.
 * 모서리: 카드 xl(14) · 안쪽 요소 lg(10). 강조색(primary)은 핵심 수치에만.
 */

function Section({ title, sub, children }: { title: string; sub?: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-4">
      <header className="flex flex-col gap-1">
        <h2 className="text-lg font-medium">{title}</h2>
        {sub && <p className="text-sm leading-6 text-muted-foreground">{sub}</p>}
      </header>
      {children}
    </section>
  );
}

function Card({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn("flex flex-col gap-4 rounded-xl bg-card p-5 ring-1 ring-border", className)}>{children}</div>;
}

const Body = ({ children, className }: { children: React.ReactNode; className?: string }) =>
  <p className={cn("text-[15px] leading-7", className)}>{children}</p>;

const Label = ({ children }: { children: React.ReactNode }) =>
  <p className="text-sm font-medium text-muted-foreground">{children}</p>;

function Bullets({ items, className }: { items: string[]; className?: string }) {
  return (
    <ul className={cn("flex flex-col gap-2 text-[15px] leading-7", className)}>
      {items.map((t, i) => (
        <li key={i} className="flex gap-2.5">
          <span className="mt-3 size-1 shrink-0 rounded-full bg-foreground/40" aria-hidden />
          <span>{t}</span>
        </li>
      ))}
    </ul>
  );
}

/**
 * 근거 대화 — 이 리포트만의 표시. 실제 대화처럼 내 말은 오른쪽, 상대 말은 왼쪽.
 * 문장은 서버가 메시지 번호로 찾아 넣은 원문 그대로다.
 */
function EvidenceList({ items }: { items: EvidenceT[] }) {
  if (!items.length) return null;
  return (
    <ul className="flex flex-col gap-5 border-t border-border pt-4">
      {items.map((e, i) => {
        const quotes = e.quotes?.length ? e.quotes : e.quote.split(" / ");   // 예전 결과는 " / "로 이어져 있다
        const mine = e.sender === "나";
        return (
          <li key={i} className="flex flex-col gap-2">
            <div className={cn("flex flex-col gap-1", mine ? "items-end" : "items-start")}>
              <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <span className={cn("size-1.5 rounded-full", mine ? "bg-series-me" : "bg-series-partner")} aria-hidden />
                {mine ? "나" : "상대"}
              </span>
              {quotes.map((q, j) => (
                <q
                  key={j}
                  className={cn(
                    "max-w-[85%] whitespace-pre-line rounded-lg px-3 py-2 text-[15px] leading-6 before:content-none after:content-none",
                    mine ? "bg-bubble-me" : "bg-bubble-partner",
                    j === 0 && (mine ? "rounded-tr-sm" : "rounded-tl-sm"),
                  )}
                >
                  {q}
                </q>
              ))}
            </div>
            <p className="text-sm leading-6 text-muted-foreground">{e.why}</p>
          </li>
        );
      })}
    </ul>
  );
}

function Figure({ label, value, sub, strong }: { label: string; value: string; sub?: string; strong?: boolean }) {
  return (
    <div className="flex flex-col gap-1 p-4">
      <span className="text-xs leading-5 text-muted-foreground">{label}</span>
      <span className={cn("text-2xl font-medium tabular-nums", strong && "text-primary")}>{value}</span>
      {sub && <span className="text-xs leading-5 text-muted-foreground">{sub}</span>}
    </div>
  );
}

const pct = (v: number | null) => (v === null ? "—" : `${Math.round(v * 100)}%`);

const REUNION_STYLE = {
  good: { icon: CheckCircle2, cls: "text-[oklch(0.45_0.09_150)]" },
  wait: { icon: Clock, cls: "text-[oklch(0.5_0.09_70)]" },
  stop: { icon: CircleSlash, cls: "text-[oklch(0.5_0.12_25)]" },
} as const;

export function ReportView({ report }: { report: ReportT }) {
  if (report.version !== 2) {
    return <Card><Body>이전 방식으로 만든 리포트라 지금 화면에서 보여드릴 수 없어요. 새로 분석해 주세요.</Body></Card>;
  }
  const m = report.metrics;
  const reuniteMode = report.mode === "reunite";
  const reunion = (reuniteMode ? REUNION_LABEL_REUNITE : REUNION_LABEL)[report.reunion.recommendation];
  const RIcon = REUNION_STYLE[reunion.tone].icon;
  const stageIdx = KNAPP_STAGES.findIndex((s) => s.key === report.relationshipStage.stage);
  const stage = KNAPP_STAGES[stageIdx];
  const horsemenKeys = ["criticism", "contempt", "defensiveness", "stonewalling"] as const;

  return (
    <div className="flex flex-col gap-12">
      <Section title="분석 요약" sub="관찰한 사실을 먼저 정리하고, 그 의미를 관계 심리학 이론으로 해석했어요.">
        <Card>
          <Body>{report.formulation.overview}</Body>
          <div className="flex flex-col gap-2 border-t border-border pt-4">
            <Label>관찰된 사실</Label>
            <Bullets items={report.formulation.keyObservations} />
          </div>
          <div className="flex flex-col gap-2 border-t border-border pt-4">
            <Label>어떤 관점으로 봤나요</Label>
            <Body className="text-muted-foreground">{report.formulation.theoreticalLens}</Body>
          </div>
        </Card>
      </Section>

      <Section title="두 사람의 애착 신호" sub="성인 애착이론의 2차원 모델(애착 불안 × 애착 회피)로 봤어요.">
        <AttachmentMap me={report.me.dimensions} partner={report.partner.dimensions} />
        {(["me", "partner"] as const).map((k) => {
          const g = report[k];
          const note = borderlineNote(g.dimensions);
          return (
            <Card key={k}>
              <div className="flex flex-col gap-1">
                <div className="flex items-baseline justify-between gap-3">
                  <h3 className="flex items-center gap-2 text-lg font-medium">
                    <span className={cn("size-2 rounded-full", k === "me" ? "bg-series-me" : "bg-series-partner")} aria-hidden />
                    {k === "me" ? "나" : "상대"} · {TYPE_LABEL[g.primary]} 경향
                  </h3>
                  <span className="shrink-0 text-xs text-muted-foreground tabular-nums">확신도 {pct(g.confidence)}</span>
                </div>
                <p className="text-sm text-muted-foreground">{TYPE_DESC[g.primary]}</p>
              </div>
              <dl className="grid grid-cols-2 divide-x divide-border rounded-lg bg-muted text-sm">
                <div className="flex items-baseline justify-between gap-2 px-3 py-2.5">
                  <dt className="text-muted-foreground">애착 불안</dt><dd className="font-medium tabular-nums">{pct(g.dimensions.anxiety)}</dd>
                </div>
                <div className="flex items-baseline justify-between gap-2 px-3 py-2.5">
                  <dt className="text-muted-foreground">애착 회피</dt><dd className="font-medium tabular-nums">{pct(g.dimensions.avoidance)}</dd>
                </div>
              </dl>
              {note && <p className="-mt-2 text-sm text-muted-foreground">{note}</p>}
              <Body>{g.strategy}</Body>
              <EvidenceList items={g.evidence} />
            </Card>
          );
        })}
      </Section>

      <Section title="고트만 관계 연구로 본 대화" sub="존 고트만이 수천 쌍의 커플을 관찰해 찾은 지표들이에요. 수치는 대화 속 말들을 행동별로 분류해 그대로 센 값이에요.">
        <div className="grid grid-cols-2 overflow-hidden rounded-xl bg-card ring-1 ring-border [&>*]:border-border [&>*:nth-child(odd)]:border-r [&>*:nth-child(n+3)]:border-t">
          <Figure
            label="긍정 : 부정 상호작용"
            value={m.ratio === null ? "부정 없음" : `${m.ratio} : 1`}
            sub="안정적인 관계는 갈등 중에도 약 5 : 1"
            strong
          />
          <Figure
            label="상대가 나의 연결 시도에 다가간 비율"
            value={pct(m.bidResponses["상대"].towardRate)}
            sub={`${m.bidResponses["상대"].total}번 중 · 오래가는 커플 약 86%`}
          />
          <Figure
            label="내가 상대의 연결 시도에 다가간 비율"
            value={pct(m.bidResponses["나"].towardRate)}
            sub={`${m.bidResponses["나"].total}번 중`}
          />
          <Figure
            label="회복 시도"
            value={`${m.codeCounts["나"].repair_attempt + m.codeCounts["상대"].repair_attempt}번`}
            sub={`나 ${m.codeCounts["나"].repair_attempt} · 상대 ${m.codeCounts["상대"].repair_attempt}`}
          />
        </div>
        <Card>
          <Body>{report.gottman.interpretation}</Body>
          <div className="flex flex-col gap-2 border-t border-border pt-4">
            <Label>관계의 네 가지 독</Label>
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-xs text-muted-foreground">
                  <th className="py-2 text-left font-normal">신호</th>
                  <th className="w-12 py-2 text-right font-normal">나</th>
                  <th className="w-12 py-2 text-right font-normal">상대</th>
                </tr>
              </thead>
              <tbody>
                {horsemenKeys.map((h) => (
                  <tr key={h} className="border-b border-border last:border-0">
                    <th scope="row" className="py-3 text-left font-normal">
                      {HORSEMAN_LABEL[h]}
                      <span className="block pt-0.5 text-xs leading-5 text-muted-foreground">{HORSEMAN_DESC[h]}</span>
                    </th>
                    <td className="py-3 text-right align-top tabular-nums">{m.horsemen["나"][h]}</td>
                    <td className="py-3 text-right align-top tabular-nums">{m.horsemen["상대"][h]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
        {report.gottman.horsemen.map((h, i) => (
          <Card key={i}>
            <div className="flex items-baseline gap-2">
              <h3 className="text-lg font-medium">{HORSEMAN_LABEL[h.type]}</h3>
              <span className="text-sm text-muted-foreground">{h.who} · {SEVERITY_LABEL[h.severity]}</span>
            </div>
            <Body>{h.interpretation}</Body>
            <EvidenceList items={h.evidence} />
          </Card>
        ))}
        <Card>
          <div className="flex flex-col gap-2">
            <Label>연결 시도와 반응</Label>
            <Body>{report.gottman.bids}</Body>
          </div>
          <div className="flex flex-col gap-2 border-t border-border pt-4">
            <Label>회복 시도</Label>
            <Body>{report.gottman.repair}</Body>
          </div>
        </Card>
      </Section>

      <Section title={`반복된 고리: ${report.dynamic.name}`} sub="정서중심치료(EFT)에서는 한 사람이 아니라 이 고리 자체를 문제로 봐요.">
        <Card>
          <ol className="flex flex-col items-stretch">
            {report.dynamic.cycle.map((c, i) => (
              <li key={i} className="flex flex-col items-center">
                <span className="flex w-full gap-3 rounded-lg bg-muted px-4 py-3 text-[15px] leading-6">
                  <span className="shrink-0 text-muted-foreground tabular-nums">{i + 1}</span>
                  {c}
                </span>
                {i < report.dynamic.cycle.length - 1 && <ArrowDown className="my-1 size-4 text-muted-foreground" strokeWidth={1.5} aria-hidden />}
              </li>
            ))}
          </ol>
          <p className="-mt-1 text-center text-xs text-muted-foreground">마지막 단계가 다시 첫 단계를 불러와요</p>
          <div className="border-t border-border pt-4"><Body>{report.dynamic.description}</Body></div>
          <EvidenceList items={report.dynamic.evidence} />
        </Card>
      </Section>

      {stage && (
        <Section title="지금 관계는 어디쯤일까" sub="Knapp의 관계 단계 모델: 가까워지는 5단계와 멀어지는 5단계">
          <Card>
            <div className="flex flex-col gap-2">
              <div className="grid grid-cols-10 gap-1" aria-hidden>
                {KNAPP_STAGES.map((s, i) => (
                  <span key={s.key} className={cn("h-1.5 rounded-sm", i === stageIdx ? "bg-primary" : "bg-foreground/10")} />
                ))}
              </div>
              <div className="flex justify-between text-xs text-muted-foreground"><span>가까워지는 단계</span><span>멀어지는 단계</span></div>
            </div>
            <div className="flex flex-col gap-1">
              <h3 className="text-lg font-medium">{stageIdx + 1}단계 · {stage.label}</h3>
              <p className="text-sm text-muted-foreground">{stage.desc}</p>
            </div>
            <Body>{report.relationshipStage.explanation}</Body>
          </Card>
        </Section>
      )}

      {report.timeline.length > 0 && (
        <Section title="시간에 따른 변화">
          <ol className="flex flex-col gap-6 border-l border-foreground/15 pl-5">
            {report.timeline.map((t, i) => (
              <li key={i} className="relative flex flex-col gap-1">
                <span className="absolute -left-[24px] top-2 size-2 rounded-full bg-foreground/40 ring-4 ring-background" aria-hidden />
                <span className="text-sm text-muted-foreground tabular-nums">{t.period} · {PHASE_LABEL[t.phase]}</span>
                <Body>{t.note}</Body>
              </li>
            ))}
          </ol>
        </Section>
      )}

      {report.breakupHypotheses.length > 0 && (
        <Section title="멀어진 이유, 이렇게 짐작해요" sub="대화만 보고 세운 가설이라 실제와 다를 수 있어요.">
          <Card className="gap-0 py-1">
            {report.breakupHypotheses.map((h, i) => (
              <div key={i} className="flex flex-col gap-1.5 border-b border-border py-4 last:border-0">
                <span className="text-xs text-muted-foreground">가능성 {LIKELIHOOD_LABEL[h.likelihood]}</span>
                <Body>{h.hypothesis}</Body>
                <p className="text-sm leading-6 text-muted-foreground">근거: {h.theoryBasis}</p>
              </div>
            ))}
          </Card>
        </Section>
      )}

      <Section title={reuniteMode ? "다시 만나기 위해" : "다시 만나는 것에 대해"}>
        <Card>
          <div className="flex items-start gap-3">
            <RIcon className={cn("mt-0.5 size-5 shrink-0", REUNION_STYLE[reunion.tone].cls)} strokeWidth={1.5} aria-hidden />
            <h3 className="text-lg font-medium leading-7">{reunion.title}</h3>
          </div>
          <Body>{report.reunion.reasoning}</Body>
          {report.reunion.positiveSignals.length > 0 && (
            <div className="flex flex-col gap-2 border-t border-border pt-4">
              <p className="flex items-center gap-2 text-sm font-medium text-muted-foreground"><Sprout className="size-4" strokeWidth={1.5} aria-hidden />희망적인 신호</p>
              <Bullets items={report.reunion.positiveSignals} />
            </div>
          )}
          {report.reunion.redFlags.length > 0 && (
            <div className="flex flex-col gap-2 border-t border-border pt-4">
              <p className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                <AlertTriangle className="size-4" strokeWidth={1.5} aria-hidden />
                {reuniteMode ? "재회를 위해 넘어야 할 과제" : "조심해야 할 신호"}
              </p>
              <Bullets items={report.reunion.redFlags} />
            </div>
          )}
        </Card>
      </Section>

      <Section title="다음 걸음">
        <ol className="flex flex-col">
          {report.actionPlan.map((a, i) => (
            <li key={a.step} className="flex gap-4">
              <div className="flex flex-col items-center">
                <span className="flex size-7 shrink-0 items-center justify-center rounded-full text-sm font-medium tabular-nums ring-1 ring-foreground/20">{a.step}</span>
                {i < report.actionPlan.length - 1 && <span className="w-px flex-1 bg-foreground/15" aria-hidden />}
              </div>
              <div className="flex flex-col gap-1.5 pb-8">
                <h3 className="pt-0.5 font-medium leading-6">{a.title}</h3>
                <p className="text-sm text-muted-foreground">{a.timing}</p>
                <Body>{a.detail}</Body>
                <p className="text-sm leading-6 text-muted-foreground">왜 도움이 되나요: {a.rationale}</p>
              </div>
            </li>
          ))}
        </ol>
      </Section>

      <Section
        title="언젠가 연락한다면"
        sub={report.firstMessage ? "지금 바로 보내라는 뜻이 아니에요. 위의 시간을 충분히 가진 뒤에 참고해 주세요." : undefined}
      >
        {report.firstMessage ? (
          <Card>
            <div className="flex flex-col items-end gap-1">
              <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <span className="size-1.5 rounded-full bg-series-me" aria-hidden />보낼 메시지 초안
              </span>
              <p className="max-w-[85%] whitespace-pre-line rounded-lg rounded-tr-sm bg-bubble-me px-3 py-2 text-[15px] leading-7">{report.firstMessage.draft}</p>
            </div>
            <Body className="text-muted-foreground">{report.firstMessage.whyItWorks}</Body>
            {report.firstMessage.avoid.length > 0 && (
              <div className="flex flex-col gap-2 border-t border-border pt-4">
                <Label>피해야 할 것</Label>
                <Bullets items={report.firstMessage.avoid} />
              </div>
            )}
          </Card>
        ) : (
          <Card>
            <Body>
              {report.reunion.recommendation === "not_recommended"
                ? "이번 분석에서는 다시 연락하는 것을 권하지 않아서 첫 메시지 초안을 드리지 않았어요. 위의 판단 이유와 나를 위한 계획을 먼저 봐 주세요."
                : "이번 분석에서는 첫 메시지 초안이 만들어지지 않았어요. 지금은 위의 계획대로 시간을 가지는 데 집중해 주세요."}
            </Body>
          </Card>
        )}
      </Section>

      {report.selfGrowth.length > 0 && (
        <Section title="나를 위해 돌아볼 점" sub="누구의 잘못을 따지려는 게 아니에요.">
          <Card><Bullets items={report.selfGrowth} /></Card>
        </Section>
      )}

      <Section title="이 분석의 방법과 한계">
        <Card>
          <div className="flex flex-col gap-2">
            <Label>어떻게 분석했나요</Label>
            <Body className="text-muted-foreground">
              보내 주신 대화 중 {m.totalMessages}개 메시지를 애착이론·고트만 연구 등에 근거한 20가지 행동 기준으로 하나씩 분류했고({m.codedMessages}개에 해당 행동이 있었어요),
              그 결과를 센 수치와 전체 대화 통계를 바탕으로 AI가 해석했어요. 인용된 문장은 모두 실제 대화에서 그대로 가져왔어요.
            </Body>
          </div>
          <div className="flex flex-col gap-2 border-t border-border pt-4">
            <Label>한계</Label>
            <Bullets items={report.limitations} className="text-muted-foreground" />
          </div>
        </Card>
      </Section>
    </div>
  );
}
