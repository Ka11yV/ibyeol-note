/**
 * 랜딩 (명세: 문제 공감, 샘플 리포트 미리보기, 개인정보 원칙 3줄, CTA).
 * 첫 화면의 그림은 결과물 자체 — 가상의 대화 말풍선과 애착 지도를 코드로 그린다.
 * 미리보기 데이터는 모두 지어낸 예시이며 실제 사용자 대화가 아니다.
 * 재회를 약속하는 문구(확률·보장)는 쓰지 않는다.
 */
import Link from "next/link";
import { ArrowDown } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { PrivacyPoints } from "@/components/analyze/privacy-points";
import { AttachmentMap } from "@/components/result/attachment-map";
import { cn } from "@/lib/utils";

const SAMPLE_CHAT: { who: "나" | "상대"; text: string }[] = [
  { who: "상대", text: "오늘도 하루 종일 연락 없었네" },
  { who: "상대", text: "나만 기다리는 것 같아" },
  { who: "나", text: "일이 많았어 미안" },
  { who: "나", text: "나중에 얘기하자" },
];

const WORRIES = [
  "지금 연락하면 더 멀어질까",
  "왜 늘 같은 데서 부딪혔을까",
  "답장이 늦으면 왜 이렇게 불안했을까",
];

const FREE = ["두 사람의 애착 경향", "대화에서 찾은 핵심 발견 3가지"];
const PAID = [
  "근거가 된 실제 대화와 함께 보는 애착 신호",
  "고트만 연구로 본 대화 지표와 반복된 갈등 고리",
  "헤어지게 된 흐름에 대한 가설",
  "다시 다가가기 위한 단계별 계획",
  "상대 성향에 맞춘 첫 메시지 초안",
];

const STEPS = [
  { title: "카톡에서 대화 내보내기", desc: "대화방 설정의 '대화 내보내기'로 파일을 저장해요." },
  { title: "누가 나인지, 원하는 것 고르기", desc: "'다시 만나고 싶어요'를 고르면 재회에 맞춰 정리해 드려요." },
  { title: "2분쯤 뒤 결과 확인", desc: "요약은 무료로 보고, 상세 리포트는 9,900원이에요." },
];

function Bubble({ who, text, first }: { who: "나" | "상대"; text: string; first?: boolean }) {
  const mine = who === "나";
  return (
    <p
      className={cn(
        "w-fit max-w-[80%] rounded-lg px-3 py-2 text-[15px] leading-6",
        mine ? "self-end bg-bubble-me" : "self-start bg-bubble-partner",
        first && (mine ? "rounded-tr-sm" : "rounded-tl-sm"),
      )}
    >
      {text}
    </p>
  );
}

function Who({ who }: { who: "나" | "상대" }) {
  const mine = who === "나";
  return (
    <span className={cn("flex items-center gap-1.5 text-xs text-muted-foreground", mine ? "self-end" : "self-start")}>
      <span className={cn("size-1.5 rounded-full", mine ? "bg-series-me" : "bg-series-partner")} aria-hidden />
      {who}
    </span>
  );
}

function Preview() {
  return (
    <figure className="flex flex-col gap-5 rounded-2xl bg-card p-5 ring-1 ring-border shadow-[0_8px_24px_-12px_oklch(0.25_0.012_50/18%)]">
      <figcaption className="flex items-center justify-between text-xs text-muted-foreground">
        <span>리포트 예시</span>
        <span>가상의 대화예요</span>
      </figcaption>

      <div className="flex flex-col gap-1">
        {SAMPLE_CHAT.map((m, i) => {
          const first = i === 0 || SAMPLE_CHAT[i - 1].who !== m.who;
          return (
            <div key={i} className={cn("flex flex-col gap-1", first && i > 0 && "mt-2")}>
              {first && <Who who={m.who} />}
              <Bubble who={m.who} text={m.text} first={first} />
            </div>
          );
        })}
      </div>

      <div className="flex flex-col gap-2 border-t border-border pt-4">
        <span className="text-xs text-muted-foreground">이렇게 읽어요</span>
        <p className="text-[15px] leading-7">
          상대가 마음을 확인하려 할수록, 나는 부담을 느껴 한 걸음 물러났어요. 둘 다 관계를 지키려던 방식이 서로를 더 멀어지게 했어요.
        </p>
      </div>

      <div className="border-t border-border pt-4">
        <AttachmentMap compact me={{ anxiety: 0.36, avoidance: 0.71 }} partner={{ anxiety: 0.79, avoidance: 0.3 }} />
      </div>
    </figure>
  );
}

function Section({ title, children, id }: { title: string; children: React.ReactNode; id?: string }) {
  return (
    <section id={id} className="flex scroll-mt-6 flex-col gap-4">
      <h2 className="text-xl font-medium leading-snug">{title}</h2>
      {children}
    </section>
  );
}

const startButton = buttonVariants({ size: "lg", className: "h-12 w-full rounded-full text-base" });

export default async function Home({ searchParams }: { searchParams: Promise<{ deleted?: string }> }) {
  const { deleted } = await searchParams;
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col px-4 pb-16">
      <header className="flex items-center justify-between py-4">
        <span className="text-base font-medium">다시, 우리</span>
        <Link href="/analyze" className="text-sm text-muted-foreground transition-colors hover:text-foreground">
          시작하기
        </Link>
      </header>

      <main className="flex flex-col gap-14">
        {deleted && (
          <p role="status" className="rounded-xl bg-secondary px-4 py-3 text-sm">분석 결과를 지웠어요.</p>
        )}

        {/* 첫 화면 */}
        <div className="flex flex-col gap-8 pt-6">
          <div className="flex flex-col gap-4">
            <h1 className="text-[28px] font-medium leading-[1.35] tracking-tight">
              다시 연락해도 될까
              <br />
              대화가 먼저 답해 줘요
            </h1>
            <p className="text-base leading-7 text-secondary-foreground">
              헤어진 뒤의 카톡 대화로 둘이 왜 엇갈렸는지, 지금 다가가도 괜찮은지, 첫마디는 어떻게 꺼낼지 같이 정리해 드려요.
            </p>
          </div>
          <div className="flex flex-col items-center gap-3">
            <Link href="/analyze" className={startButton}>내 대화로 시작하기</Link>
            <a href="#how" className="flex items-center gap-1 py-1 text-sm text-muted-foreground transition-colors hover:text-foreground">
              어떻게 진행되는지 보기
              <ArrowDown className="size-4" strokeWidth={1.5} aria-hidden />
            </a>
          </div>
          <Preview />
        </div>

        <Section title="이런 생각이 계속 맴돈다면">
          <div className="flex flex-col gap-2">
            {WORRIES.map((w, i) => (
              <p
                key={w}
                className={cn(
                  "w-fit max-w-[85%] rounded-lg bg-muted px-3 py-2 text-[15px] leading-6",
                  i === 0 && "rounded-tl-sm",
                )}
              >
                {w}
              </p>
            ))}
          </div>
          <p className="text-[15px] leading-7 text-secondary-foreground">
            혼자 곱씹으면 내 탓 아니면 상대 탓으로 끝나기 쉬워요. 실제로 주고받은 대화를 처음부터 끝까지 다시 읽으면, 둘이 어디서 엇갈렸는지가 보여요.
          </p>
        </Section>

        <Section title="리포트에 담기는 것">
          <div className="flex flex-col rounded-xl bg-card ring-1 ring-border">
            <div className="flex flex-col gap-3 p-5">
              <div className="flex items-baseline justify-between">
                <span className="font-medium">요약</span>
                <span className="text-sm text-muted-foreground">무료</span>
              </div>
              <ul className="flex flex-col gap-2 text-[15px] leading-6 text-secondary-foreground">
                {FREE.map((t) => <Item key={t}>{t}</Item>)}
              </ul>
            </div>
            <div className="flex flex-col gap-3 border-t border-border p-5">
              <div className="flex items-baseline justify-between">
                <span className="font-medium">상세 리포트</span>
                <span className="text-sm tabular-nums text-muted-foreground">9,900원</span>
              </div>
              <ul className="flex flex-col gap-2 text-[15px] leading-6 text-secondary-foreground">
                {PAID.map((t) => <Item key={t}>{t}</Item>)}
              </ul>
              <div className="mt-2 flex flex-col gap-1 rounded-lg bg-muted/60 p-4">
                <span className="text-xs text-muted-foreground">첫 메시지 초안 예시</span>
                <p className="mt-1 w-fit max-w-[90%] self-end rounded-lg rounded-tr-sm bg-bubble-me px-3 py-2 text-[15px] leading-6">
                  잘 지내? 지난번엔 내가 대화를 자꾸 미뤘던 것 같아. 그 얘기 한번 제대로 듣고 싶어서 연락했어.
                </p>
              </div>
            </div>
          </div>
          <p className="text-sm leading-6 text-muted-foreground">
            다시 만날 수 있다고 약속하지는 않아요. 대신 지금 할 수 있는 가장 좋은 걸음을 솔직하게 알려 드려요.
          </p>
        </Section>

        <Section title="이렇게 진행돼요" id="how">
          <ol className="flex flex-col">
            {STEPS.map((s, i) => (
              <li key={s.title} className="flex gap-4">
                <div className="flex flex-col items-center">
                  <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-card text-sm tabular-nums ring-1 ring-border">
                    {i + 1}
                  </span>
                  {i < STEPS.length - 1 && <span className="w-px flex-1 bg-border" aria-hidden />}
                </div>
                <div className={cn("flex flex-col gap-1 pt-0.5", i < STEPS.length - 1 && "pb-6")}>
                  <span className="font-medium">{s.title}</span>
                  <span className="text-[15px] leading-6 text-muted-foreground">{s.desc}</span>
                </div>
              </li>
            ))}
          </ol>
        </Section>

        <Section title="대화는 이렇게 지켜요">
          <PrivacyPoints />
        </Section>

        <div className="flex flex-col gap-4">
          <Link href="/analyze" className={startButton}>내 대화로 시작하기</Link>
          <p className="text-center text-sm leading-6 text-muted-foreground">
            이 서비스는 진단이나 상담을 대신하지 않아요. 결과는 대화에서 보이는 경향을 정리한 거예요.
          </p>
        </div>
      </main>
    </div>
  );
}

function Item({ children }: { children: React.ReactNode }) {
  return (
    <li className="flex gap-2.5">
      <span className="mt-[11px] size-1 shrink-0 rounded-full bg-foreground/40" aria-hidden />
      <span>{children}</span>
    </li>
  );
}
