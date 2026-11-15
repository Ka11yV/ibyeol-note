/**
 * 랜딩 — "상담 노트" 방향.
 * 첫 화면의 그림은 카톡 대화 위에 상담사가 펜으로 밑줄을 긋고 여백에 메모를 단 모습.
 * 시그니처: 장미색 손그림 밑줄 + 명조 메모. 이 페이지와 노트 영역에서만 쓴다.
 * 대화·수치는 모두 지어낸 예시이며 실제 사용자 대화가 아니다. 재회 확률·보장 문구는 쓰지 않는다.
 */
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { PRIVACY_POINTS } from "@/components/analyze/privacy-points";
import { AttachmentMap } from "@/components/result/attachment-map";
import { cn } from "@/lib/utils";

type Who = "나" | "상대";

/** 손으로 그은 듯한 밑줄 — 살짝 흔들리는 한 획 */
function PenUnderline() {
  return (
    <svg viewBox="0 0 120 8" preserveAspectRatio="none" aria-hidden
      className="pointer-events-none absolute -bottom-2 left-1 h-2 w-[calc(100%-8px)] overflow-visible">
      <path d="M2 5 C 22 2.5, 38 6.5, 60 4.2 S 98 3, 118 5.5" fill="none" stroke="var(--primary)"
        strokeWidth={1.75} strokeLinecap="round" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

/** 여백 메모를 말풍선 쪽으로 이어 주는 짧은 곡선 화살표 */
function PenArrow({ flip }: { flip?: boolean }) {
  return (
    <svg viewBox="0 0 24 14" aria-hidden className={cn("h-3.5 w-6 shrink-0", flip && "-scale-x-100")}>
      <path d="M22 9 C 16 2, 9 2, 3 7 M3 7 L 8 6.2 M3 7 L 5.4 2.6" fill="none" stroke="var(--primary)"
        strokeWidth={1.4} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function Bubble({ who, text, first, marked }: { who: Who; text: string; first?: boolean; marked?: boolean }) {
  const mine = who === "나";
  return (
    <p className={cn(
      "relative w-fit rounded-lg px-3 py-2 text-[15px] leading-6",
      mine ? "bg-bubble-me" : "bg-bubble-partner",
      first && (mine ? "rounded-tr-sm" : "rounded-tl-sm"),
    )}>
      {text}
      {marked && <PenUnderline />}
    </p>
  );
}

function Note({ children, flip }: { children: React.ReactNode; flip?: boolean }) {
  return (
    <span className={cn("flex items-center gap-1 font-serif text-[15px] leading-snug text-primary", flip && "flex-row-reverse text-right")}>
      <PenArrow flip={flip} />
      <span>{children}</span>
    </span>
  );
}

const CHAT: { who: Who; text: string; note?: string }[] = [
  { who: "상대", text: "오늘도 하루 종일 연락 없었네", note: "확인을 구하는 말" },
  { who: "상대", text: "나만 기다리는 것 같아" },
  { who: "나", text: "일이 많았어 미안" },
  { who: "나", text: "나중에 얘기하자", note: "대화를 미룸" },
];

function AnnotatedChat() {
  return (
    <figure className="flex flex-col gap-5 rounded-2xl bg-muted/70 p-5 sm:p-6">
      <figcaption className="flex justify-between text-xs text-muted-foreground">
        <span>예시 · 지어낸 대화</span>
        <span className="tabular-nums">3월 14일 밤</span>
      </figcaption>
      <div className="flex flex-col gap-1.5">
        {CHAT.map((m, i) => {
          const mine = m.who === "나";
          const first = i === 0 || CHAT[i - 1].who !== m.who;
          return (
            <div key={i} className={cn("flex flex-col gap-1", mine ? "items-end" : "items-start", first && i > 0 && "mt-3")}>
              {first && (
                <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <span className={cn("size-1.5 rounded-full", mine ? "bg-series-me" : "bg-series-partner")} aria-hidden />
                  {m.who}
                </span>
              )}
              <div className={cn("flex max-w-full items-center gap-2", mine && "flex-row-reverse")}>
                <Bubble who={m.who} text={m.text} first={first} marked={!!m.note} />
                {m.note && <Note flip={mine}>{m.note}</Note>}
              </div>
            </div>
          );
        })}
      </div>
      <p className="border-t border-foreground/10 pt-4 font-serif text-[15px] leading-7 text-primary">
        3월부터 같은 장면이 <span className="relative mx-2 inline-block">11번<PenCircle /></span> 반복됐어요
      </p>
    </figure>
  );
}

/** 숫자에 펜으로 두른 동그라미 */
function PenCircle() {
  return (
    <svg viewBox="0 0 60 30" preserveAspectRatio="none" aria-hidden
      className="pointer-events-none absolute -inset-x-2 -inset-y-1.5 h-[calc(100%+12px)] w-[calc(100%+16px)] overflow-visible">
      <path d="M8 18 C 6 8, 24 3, 40 4 C 56 5, 60 16, 50 23 C 40 29, 14 28, 7 21 C 4 17, 9 10, 16 8"
        fill="none" stroke="var(--primary)" strokeWidth={1.3} strokeLinecap="round" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

const LOOP = ["연락이 뜸해짐", "상대가 마음을 확인하려 함", "내가 대화를 미룸", "서운함이 쌓임"];

/** 노트 한 장: 왼쪽 여백에 번호와 제목, 오른쪽에 내용 */
function NoteRow({ n, title, lead, children }: { n: number; title: string; lead: string; children?: React.ReactNode }) {
  return (
    <li className="grid gap-4 border-t border-border py-8 md:grid-cols-[200px_1fr] md:gap-10">
      <div className="flex items-baseline gap-3 md:flex-col md:gap-1">
        <span className="font-serif text-lg tabular-nums text-muted-foreground">{n}</span>
        <h3 className="font-serif text-xl leading-snug">{title}</h3>
      </div>
      <div className="flex flex-col gap-5">
        <p className="text-base leading-7 text-secondary-foreground">{lead}</p>
        {children}
      </div>
    </li>
  );
}

const startButton = buttonVariants({ size: "lg", className: "h-12 rounded-full px-7 text-base" });

export default async function Home({ searchParams }: { searchParams: Promise<{ deleted?: string }> }) {
  const { deleted } = await searchParams;
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-5xl flex-col px-5 pb-16 md:px-8">
      <header className="flex items-center justify-between py-5">
        <span className="font-serif text-lg">다시, 우리</span>
        <Link href="/analyze" className="text-sm text-muted-foreground transition-colors hover:text-foreground">
          시작하기
        </Link>
      </header>

      <main className="flex flex-col">
        {deleted && (
          <p role="status" className="mb-6 w-fit rounded-lg bg-secondary px-4 py-3 text-sm">분석 결과를 지웠어요.</p>
        )}

        {/* 첫 화면: 왼쪽 글, 오른쪽 밑줄 그은 대화 (모바일은 위아래) */}
        <section className="grid items-center gap-10 pb-16 pt-6 md:min-h-[min(calc(100dvh-72px),720px)] md:grid-cols-[1fr_1.05fr] md:gap-14 md:py-12">
          <div className="flex flex-col gap-6">
            <h1 className="font-serif text-[34px] leading-[1.3] md:text-5xl md:leading-[1.25]">
              그때 그 대화,
              <br />
              다시 읽어 볼까요
            </h1>
            <p className="max-w-[26rem] text-base leading-7 text-secondary-foreground md:text-lg md:leading-8">
              헤어진 뒤 남은 카톡을 올리면, 둘이 자꾸 같은 자리에서 멈췄던 순간을 찾아 밑줄을 긋고 이유를 적어 드려요.
            </p>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
              <Link href="/analyze" className={startButton}>내 대화 올리기</Link>
              <a href="#notes" className="text-sm text-muted-foreground underline-offset-4 transition-colors hover:text-foreground hover:underline">
                무엇이 적히는지 보기
              </a>
            </div>
          </div>
          <AnnotatedChat />
        </section>

        {/* 노트에 적히는 것 */}
        <section id="notes" className="scroll-mt-6">
          <h2 className="pb-6 font-serif text-2xl md:text-3xl">노트에는 이런 게 적혀요</h2>
          <ol>
            <NoteRow n={1} title="두 사람의 자리" lead="버림받을까 걱정하는 마음(불안)과 가까워지면 불편한 마음(회피), 두 축 위에서 각자 어디쯤 서 있는지 짚어요.">
              <div className="max-w-[340px]">
                <AttachmentMap compact me={{ anxiety: 0.36, avoidance: 0.71 }} partner={{ anxiety: 0.79, avoidance: 0.3 }} />
              </div>
            </NoteRow>
            <NoteRow n={2} title="반복된 고리" lead="싸움의 주제는 매번 달라도 흐름은 비슷해요. 대화 전체에서 되풀이된 순서를 찾아요.">
              <ol className="flex flex-col gap-2">
                {LOOP.map((s, i) => (
                  <li key={s} className="flex items-center gap-3 text-[15px]">
                    <span className="w-4 text-right font-serif tabular-nums text-muted-foreground">{i + 1}</span>
                    <span className="rounded-lg bg-card px-3 py-2 ring-1 ring-border">{s}</span>
                  </li>
                ))}
                <li className="pl-7 font-serif text-[15px] text-primary">그리고 다시 1번으로</li>
              </ol>
            </NoteRow>
            <NoteRow n={3} title="다음 걸음" lead="지금 연락해도 괜찮은지, 괜찮다면 언제 어떤 말로 시작할지. 상대의 성향에 맞춰 첫 메시지 초안까지 적어요.">
              <div className="flex flex-col items-end gap-1 sm:max-w-md">
                <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <span className="size-1.5 rounded-full bg-series-me" aria-hidden />첫 메시지 초안
                </span>
                <p className="rounded-lg rounded-tr-sm bg-bubble-me px-3 py-2 text-[15px] leading-6">
                  잘 지내? 지난번엔 내가 얘기를 자꾸 미뤘던 것 같아. 그때 하고 싶었던 말, 이제라도 듣고 싶어.
                </p>
              </div>
            </NoteRow>
          </ol>
          <p className="border-t border-border pt-6 text-[15px] leading-7 text-muted-foreground md:pl-[240px]">
            요약은 무료로 먼저 보고, 노트 전체는 9,900원이에요. 다시 만날 수 있다고 약속하지는 않아요. 지금 할 수 있는 가장 나은 걸음을 솔직하게 적어요.
          </p>
        </section>

        {/* 개인정보 원칙 3줄 */}
        <section className="mt-20 grid gap-4 border-t border-border pt-8 md:grid-cols-[200px_1fr] md:gap-10">
          <h2 className="font-serif text-xl">대화는 이렇게 다뤄요</h2>
          <ul className="flex flex-col gap-4">
            {PRIVACY_POINTS.map(({ icon: Icon, text }) => (
              <li key={text} className="flex gap-3 text-[15px] leading-7 text-secondary-foreground">
                <Icon className="mt-1.5 size-4 shrink-0 text-muted-foreground" strokeWidth={1.5} aria-hidden />
                <span>{text}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* 마무리 */}
        <section className="mt-20 flex flex-col items-start gap-5 rounded-2xl bg-muted/70 p-6 md:flex-row md:items-center md:justify-between md:p-8">
          <div className="flex flex-col gap-2">
            <p className="font-serif text-2xl leading-snug">준비물은 카톡 대화 파일 하나예요</p>
            <p className="text-[15px] leading-6 text-muted-foreground">
              대화방 설정에서 대화 내보내기 후 여기에 올리면 돼요. 2분쯤 걸려요.
            </p>
          </div>
          <Link href="/analyze" className={cn(startButton, "shrink-0")}>내 대화 올리기</Link>
        </section>

        <p className="mt-8 text-sm leading-6 text-muted-foreground">
          진단이나 상담을 대신하지 않아요. 주고받은 대화에서 보이는 경향을 정리한 거라, 대화 밖의 사정은 담기지 않아요.
        </p>
      </main>
    </div>
  );
}
