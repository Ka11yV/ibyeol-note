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
import { SiteFooter } from "@/components/legal/site-footer";
import { PenCircle, PenNote, PenUnderline } from "@/components/notes/pen";
import { cn } from "@/lib/utils";
import { TarotCard } from "@/components/tarot/tarot-card";
import { GUIDE_POSTS } from "@/lib/guide";

type Who = "나" | "상대";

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

const CHAT: { who: Who; text: string; note?: string }[] = [
  { who: "상대", text: "오늘도 하루 종일 연락 없었네", note: "확인을 구하는 말" },
  { who: "상대", text: "나만 기다리는 것 같아" },
  { who: "나", text: "일이 많았어 미안" },
  { who: "나", text: "나중에 얘기하자", note: "대화를 미룸" },
];

function AnnotatedChat() {
  return (
    <figure className="paper relative mt-4 flex flex-col gap-5 rounded-[4px] py-7 pl-[calc(var(--margin-x)+16px)] pr-5 md:-rotate-[1.2deg] sm:pr-7">
      <span className="tape" aria-hidden />
      <figcaption className="flex items-baseline justify-between text-xs text-muted-foreground">
        <span>예시 · 지어낸 대화</span>
        <span className="font-hand text-xl leading-none text-foreground/70">3월 14일 밤</span>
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
                {m.note && <PenNote flip={mine}>{m.note}</PenNote>}
              </div>
            </div>
          );
        })}
      </div>
      <p className="pt-2 font-hand text-[26px] leading-8 text-primary">
        3월부터 같은 장면이 <span className="relative mx-2 inline-block">11번<PenCircle /></span> 반복됐어요
      </p>
    </figure>
  );
}

const LOOP = ["연락이 뜸해짐", "상대가 마음을 확인하려 함", "내가 대화를 미룸", "서운함이 쌓임"];

/** 노트 한 장: 왼쪽 여백에 번호와 제목, 오른쪽에 내용 */
function NoteRow({ n, title, lead, children }: { n: number; title: string; lead: string; children?: React.ReactNode }) {
  return (
    <li className="grid gap-4 border-t border-border py-10 md:grid-cols-[200px_1fr] md:gap-10 md:py-14">
      <div className="flex items-baseline gap-3 md:flex-col md:gap-1">
        <span className="font-serif text-2xl leading-none tabular-nums text-primary">{n}</span>
        <h3 className="font-serif text-2xl leading-snug md:text-[28px]">{title}</h3>
      </div>
      <div className="flex flex-col gap-5">
        <p className="text-base leading-7 text-secondary-foreground md:text-[17px] md:leading-8">{lead}</p>
        {children}
      </div>
    </li>
  );
}

const startButton = buttonVariants({ size: "lg", className: "h-12 rounded-full px-7 text-base" });

export default async function Home({ searchParams }: { searchParams: Promise<{ deleted?: string }> }) {
  const { deleted } = await searchParams;
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-5xl flex-col overflow-x-clip px-5 md:px-8">
      <header className="flex items-center justify-between py-5">
        <span className="font-serif text-lg">이별노트</span>
        <nav className="flex items-center gap-5 text-sm text-muted-foreground">
          <Link href="/tarot" className="transition-colors hover:text-foreground">타로</Link>
          <Link href="/guide" className="transition-colors hover:text-foreground">심리 노트</Link>
          <Link href="/analyze" className="transition-colors hover:text-foreground">시작하기</Link>
        </nav>
      </header>

      <main className="flex flex-col">
        {deleted && (
          <p role="status" className="mb-6 w-fit rounded-lg bg-secondary px-4 py-3 text-sm">분석 결과를 지웠어요.</p>
        )}

        {/* 첫 화면: 왼쪽 글, 오른쪽 밑줄 그은 대화 (모바일은 위아래) */}
        <section className="grid items-center gap-12 pb-20 pt-6 md:min-h-[min(calc(100dvh-72px),760px)] md:grid-cols-[1.05fr_1fr] md:gap-16 md:py-12">
          <div className="flex flex-col gap-6">
            <h1 className="font-serif text-[40px] leading-[1.22] tracking-[-0.01em] md:text-[64px] md:leading-[1.15]">
              그 사람은 왜
              <br />
              그렇게 말했을까
            </h1>
            <p className="max-w-[26rem] text-base leading-7 text-secondary-foreground md:text-lg md:leading-8">
              헤어진 뒤 남은 카톡을 올리면, 그 말 아래 있던 마음과 둘이 되풀이한 고리를 심리학으로 읽어 드려요.
            </p>
            <div className="flex flex-col gap-3">
              <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
                <Link href="/analyze" className={startButton}>무료로 1장 읽어 보기</Link>
                <a href="#notes" className="text-sm text-muted-foreground underline-offset-4 transition-colors hover:text-foreground hover:underline">
                  무엇이 적히는지 보기
                </a>
              </div>
              <p className="text-sm text-muted-foreground">2분이면 돼요 · 대화는 서버에 저장하지 않아요</p>
            </div>
          </div>
          <AnnotatedChat />
        </section>

        {/* 노트에 적히는 것 */}
        <section id="notes" className="scroll-mt-6">
          <h2 className="pb-8 font-serif text-[30px] leading-snug md:text-[40px]">노트에는 이런 게 적혀요</h2>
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
          <div className="border-t border-border py-6 md:pl-[240px]">
            <Link href="/sample" className="inline-flex items-center gap-1 font-serif text-lg text-primary underline-offset-4 hover:underline">
              지어낸 대화로 만든 전체 리포트 예시 보기 →
            </Link>
          </div>
          <p className="border-t border-border pt-6 text-[15px] leading-7 text-muted-foreground md:pl-[240px]">
            1장은 무료로 끝까지 읽고, 나머지 장은 9,900원이에요. 다시 만날 수 있다고 약속하지는 않아요. 지금 할 수 있는 가장 나은 걸음을 솔직하게 적어요.
          </p>
        </section>

        {/* 더 둘러보기: 타로와 심리 노트 */}
        <section className="mt-20 grid gap-4 md:grid-cols-2">
          <Link href="/tarot" className="group flex items-center gap-5 rounded-2xl bg-card p-5 ring-1 ring-border transition-colors hover:bg-muted/50">
            <div className="w-[72px] shrink-0 -rotate-3"><TarotCard n={17} /></div>
            <div className="flex flex-col gap-1.5">
              <span className="font-hand text-[20px] leading-none text-primary">이별 타로</span>
              <span className="font-serif text-[20px] leading-snug">카드 세 장에 물어볼까요</span>
              <span className="text-sm leading-6 text-muted-foreground">그 사람의 마음, 우리 다시 이어질까. 카드와 기본 뜻은 무료예요.</span>
            </div>
          </Link>
          <Link href="/guide" className="group flex flex-col gap-1.5 rounded-2xl bg-card p-5 ring-1 ring-border transition-colors hover:bg-muted/50">
            <span className="font-hand text-[20px] leading-none text-primary">심리 노트</span>
            <span className="font-serif text-[20px] leading-snug">연애와 이별을 심리학으로 읽어요</span>
            <span className="text-sm leading-6 text-muted-foreground">회피형이 왜 멀쩡해 보이는지, 노컨택은 왜 필요한지, 차단은 무슨 마음인지. 연구를 바탕으로 쓴 글 {GUIDE_POSTS.length}편.</span>
          </Link>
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
            <p className="font-serif text-[26px] leading-snug md:text-[30px]">준비물은 카톡 대화 파일 하나예요</p>
            <p className="text-[15px] leading-6 text-muted-foreground">
              대화방 설정에서 대화 내보내기 후 여기에 올리면 돼요. 2분쯤 걸려요.
            </p>
          </div>
          <Link href="/analyze" className={cn(startButton, "shrink-0")}>무료로 1장 읽어 보기</Link>
        </section>

        <p className="mt-8 text-sm leading-6 text-muted-foreground">
          진단이나 상담을 대신하지 않아요. 주고받은 대화에서 보이는 경향을 정리한 거라, 대화 밖의 사정은 담기지 않아요.
        </p>
      </main>
      <div className="mt-16"><SiteFooter /></div>
    </div>
  );
}
