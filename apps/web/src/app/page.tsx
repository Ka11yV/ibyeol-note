/**
 * 홈 — 앱형 레이아웃 (한 열, 넘기는 배너 → 고민 고르기 → 구역별 카드).
 * 노트 느낌: 줄 노트 종이, 빨간 펜 밑줄과 손글씨 메모, 명조 제목. 강조색은 장밋빛 하나.
 * 대화·수치는 모두 지어낸 예시이며 실제 사용자 대화가 아니다. 재회 확률·보장 문구는 쓰지 않는다.
 */
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { AppShell, Band, SectionHead } from "@/components/app/app-shell";
import { BannerCarousel } from "@/components/home/banner-carousel";
import { PRIVACY_POINTS } from "@/components/analyze/privacy-points";
import { AttachmentMap } from "@/components/result/attachment-map";
import { PenCircle, PenMark, PenNote, PenUnderline } from "@/components/notes/pen";
import { TarotCard } from "@/components/tarot/tarot-card";
import { GUIDE_POSTS, postBySlug } from "@/lib/guide";
import { cn } from "@/lib/utils";
import { SITE_URL } from "@/lib/site";
import { ReviewQuotes } from "@/components/reviews/review-quotes";
import { getShownReviews } from "@/lib/server/reviews";
import { PRICE_LABEL } from "@/lib/price";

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

/** 밑줄 긋고 메모 단 대화 한 장 (이 서비스의 대표 장면) */
function AnnotatedChat() {
  return (
    <figure className="paper relative flex flex-col gap-5 rounded-[4px] py-7 pl-[calc(var(--margin-x)+16px)] pr-5">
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

/* ---------- 첫 화면 배너 3장 ---------- */

function BannerAnalyze() {
  return (
    <Link href="/analyze" className="paper flex h-[360px] flex-col justify-between overflow-hidden px-5 pb-6 pl-[calc(var(--margin-x)+16px)] pt-8">
      <div className="flex w-full flex-col gap-1.5 pr-1" aria-hidden>
        <p className="relative w-fit rounded-lg rounded-tl-sm bg-bubble-partner px-3 py-2 text-[14px] leading-5">
          나만 기다리는 것 같아<PenUnderline />
        </p>
        <p className="w-fit self-end rounded-lg rounded-tr-sm bg-bubble-me px-3 py-2 text-[14px] leading-5">나중에 얘기하자</p>
        <span className="self-end pt-1 font-hand text-[19px] leading-none text-primary">↑ 대화를 미룸</span>
      </div>
      <div className="flex flex-col gap-2">
        <span className="font-hand text-[20px] leading-none text-primary">대화 분석</span>
        <h1 className="font-serif text-[30px] font-bold leading-[1.3] tracking-[-0.01em]">
          그 사람은 왜<br />그렇게 말했을까
        </h1>
        <p className="text-[14px] leading-6 text-secondary-foreground">남은 카톡으로 그 말 아래 있던 마음을 읽어요</p>
      </div>
    </Link>
  );
}

function BannerTarot() {
  return (
    <Link href="/tarot" className="relative flex h-[360px] flex-col justify-end overflow-hidden bg-[oklch(0.94_0.025_20)] px-5 pb-6">
      <div className="absolute right-4 top-7 flex w-[220px] items-start" aria-hidden>
        <div className="w-[76px] -rotate-[9deg] translate-y-3"><TarotCard n={6} eager /></div>
        <div className="z-10 -mx-3 w-[84px]"><TarotCard n={17} eager /></div>
        <div className="w-[76px] rotate-[9deg] translate-y-3"><TarotCard n={19} eager /></div>
      </div>
      <div className="flex flex-col gap-2">
        <span className="font-hand text-[20px] leading-none text-primary">이별 타로</span>
        <p className="font-serif text-[30px] font-bold leading-[1.3] tracking-[-0.01em]">그 사람과 재회할 수<br />있을까요?</p>
        <p className="text-[14px] leading-6 text-secondary-foreground">그 사람의 마음, 우리 다시 이어질까</p>
      </div>
    </Link>
  );
}

function BannerGuide() {
  const post = postBySlug("avoidant-after-breakup");
  return (
    <Link href="/guide/avoidant-after-breakup" className="flex h-[360px] flex-col justify-between bg-band px-5 pb-6 pt-8">
      <div className="paper ml-auto w-[240px] rotate-[1.5deg] rounded-[3px] py-4 pl-[calc(var(--margin-x)+12px)] pr-4" aria-hidden>
        <p className="font-hand text-[19px] leading-8 text-foreground/80">괜찮아 보이는 것과</p>
        <p className="font-hand text-[19px] leading-8 text-foreground/80">
          <PenMark>괜찮은 것</PenMark>은 달라요
        </p>
      </div>
      <div className="flex flex-col gap-2">
        <span className="font-hand text-[20px] leading-none text-primary">심리 노트</span>
        <p className="font-serif text-[28px] font-bold leading-[1.32] tracking-[-0.01em]">{post?.title ?? "회피형은 왜 이별 후 아무렇지 않아 보일까"}</p>
      </div>
    </Link>
  );
}

/* ---------- 고민 고르기 (은하의 '지금 나에게 필요한' 대화 카드) ---------- */

const WORRIES: { label: string; href: string }[] = [
  { label: "그 사람은 왜 그렇게 말했을까", href: "/analyze" },
  { label: "다시 연락해도 될까", href: "/tarot" },
  { label: "차단당했어요", href: "/guide/blocked" },
  { label: "회피형인 것 같아요", href: "/guide/avoidant-after-breakup" },
  { label: "자꾸 내 잘못만 보여요", href: "/guide/my-mistakes" },
  { label: "연락이 왔어요", href: "/guide/ex-reached-out" },
];

function WorryCard() {
  return (
    <div className="overflow-hidden rounded-2xl bg-card ring-1 ring-border">
      <div className="flex items-center justify-between border-b border-border bg-muted/60 px-4 py-3 text-sm">
        <span className="font-serif font-bold">이별노트</span>
        <span className="text-xs text-muted-foreground">노트를 펼쳤어요</span>
      </div>
      <div className="flex flex-col gap-3 p-4">
        <p className="w-fit rounded-2xl rounded-tl-sm bg-bubble-partner px-4 py-2.5 text-[15px] font-medium">요즘 어떤 게 제일 마음에 걸려요?</p>
        <ul className="flex flex-wrap gap-2">
          {WORRIES.map((w) => (
            <li key={w.label}>
              <Link href={w.href} className="flex h-9 items-center rounded-full bg-card px-3.5 text-[14px] text-secondary-foreground ring-1 ring-border transition-colors hover:bg-muted hover:text-foreground">
                {w.label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/* ---------- 노트에 적히는 것 ---------- */

const LOOP = ["연락이 뜸해짐", "상대가 마음을 확인하려 함", "내가 대화를 미룸", "서운함이 쌓임"];

function NoteCard({ n, title, lead, children }: { n: number; title: string; lead: string; children?: React.ReactNode }) {
  return (
    <li className="flex flex-col gap-4 rounded-2xl bg-card p-5 ring-1 ring-border">
      <div className="flex flex-col gap-1.5">
        <span className="font-hand text-[20px] leading-none text-primary">{n}장</span>
        <h3 className="text-[18px] font-semibold leading-snug">{title}</h3>
        <p className="text-[15px] leading-6 text-muted-foreground">{lead}</p>
      </div>
      {children}
    </li>
  );
}

const startButton = "flex h-[52px] w-full items-center justify-center rounded-xl bg-primary text-[16px] font-semibold text-primary-foreground transition-opacity hover:opacity-90 md:w-fit md:rounded-full md:px-8";
/** 구역 공통: 휴대폰은 좌우 20px, 컴퓨터는 가운데 1024px 폭 */
const sec = "flex w-full flex-col px-5 py-10 md:mx-auto md:max-w-5xl md:px-8 md:py-20";

function MoreLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className="flex items-center gap-0.5 text-sm text-muted-foreground transition-colors hover:text-foreground">
      {children}<ChevronRight className="size-4" strokeWidth={1.5} aria-hidden />
    </Link>
  );
}

export default async function Home({ searchParams }: { searchParams: Promise<{ deleted?: string }> }) {
  const { deleted } = await searchParams;
  const posts = GUIDE_POSTS.slice(0, 4);
  const reviews = await getShownReviews("report");
  return (
    <AppShell tabs padded={false}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({
        "@context": "https://schema.org", "@type": "WebSite", name: "이별노트", alternateName: ["ibyeolnote", "이별 노트"], url: `${SITE_URL}/`,
      }) }} />
      {deleted && (
        <p role="status" className="mx-5 mt-4 rounded-lg bg-muted px-4 py-3 text-sm md:mx-auto md:mt-6 md:w-full md:max-w-5xl">분석 결과를 지웠어요.</p>
      )}

      {/* 휴대폰: 넘기는 배너 */}
      <div className="md:hidden">
        <BannerCarousel label="이별노트 소개">
          <BannerAnalyze />
          <BannerTarot />
          <BannerGuide />
        </BannerCarousel>
      </div>

      {/* 컴퓨터: 왼쪽 글, 오른쪽 밑줄 그은 대화 */}
      <section className="mx-auto hidden w-full max-w-5xl grid-cols-[1.05fr_1fr] items-center gap-16 px-8 py-20 md:grid lg:min-h-[min(calc(100dvh-64px),720px)]">
        <div className="flex flex-col gap-6">
          <span className="font-hand text-[24px] leading-none text-primary">헤어진 카톡, 다시 읽기</span>
          <h1 className="font-serif text-[56px] font-bold leading-[1.18] tracking-[-0.01em] lg:text-[64px]">그 사람은 왜<br />그렇게 말했을까</h1>
          <p className="max-w-[28rem] text-[18px] leading-8 text-secondary-foreground">
            헤어진 뒤 남은 카톡을 올리면, 그 말 아래 있던 마음과 둘이 되풀이한 고리를 심리학으로 읽어 드려요.
          </p>
          <div className="flex items-center gap-6">
            <Link href="/analyze" className={startButton}>무료로 1장 읽어 보기</Link>
            <a href="#notes" className="text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline">무엇이 적히는지 보기</a>
          </div>
          <p className="text-sm text-muted-foreground">2분이면 돼요 · 대화는 서버에 저장하지 않아요</p>
        </div>
        <div className="-rotate-[1.2deg]"><AnnotatedChat /></div>
      </section>

      {/* 첫 걸음: 버튼 하나 (휴대폰) */}
      <section className="flex flex-col gap-3 px-5 pb-10 pt-6 md:hidden">
        <p className="text-[16px] leading-7 text-secondary-foreground">
          헤어진 뒤 남은 카톡을 올리면, 그 말 아래 있던 마음과 둘이 되풀이한 고리를 심리학으로 읽어 드려요.
        </p>
        <Link href="/analyze" className={startButton}>무료로 1장 읽어 보기</Link>
        <p className="text-center text-[13px] text-muted-foreground">2분이면 돼요 · 대화는 서버에 저장하지 않아요</p>
      </section>

      <Band />

      {/* 고민 고르기 */}
      <section className={`${sec} gap-5 md:grid md:grid-cols-[1fr_1.4fr] md:items-center md:gap-16`}>
        <SectionHead kicker="오늘의 마음" title="지금 나에게 필요한 노트는" sub="마음에 걸리는 걸 고르면 맞는 글이나 기능으로 데려다 드려요." />
        <WorryCard />
      </section>

      <Band />

      {/* 대화 분석 */}
      <section id="notes" className={`${sec} scroll-mt-28 gap-6 md:gap-10`}>
        <div className="flex items-end justify-between gap-4">
          <SectionHead kicker="대화 분석" title="노트에는 이런 게 적혀요" />
          <MoreLink href="/sample">예시</MoreLink>
        </div>
        <div className="pt-3 md:hidden"><AnnotatedChat /></div>
        <ol className="flex flex-col gap-3 md:grid md:grid-cols-3 md:gap-5">
          <NoteCard n={1} title="두 사람의 자리" lead="버림받을까 걱정하는 마음(불안)과 가까워지면 불편한 마음(회피), 두 축 위에서 각자 어디쯤 서 있는지 짚어요.">
            <div className="mx-auto w-full max-w-[300px]">
              <AttachmentMap compact me={{ anxiety: 0.36, avoidance: 0.71 }} partner={{ anxiety: 0.79, avoidance: 0.3 }} />
            </div>
          </NoteCard>
          <NoteCard n={2} title="반복된 고리" lead="싸움의 주제는 매번 달라도 흐름은 비슷해요. 대화 전체에서 되풀이된 순서를 찾아요.">
            <ol className="flex flex-col gap-2">
              {LOOP.map((s, i) => (
                <li key={s} className="flex items-center gap-3 text-[15px]">
                  <span className="w-4 text-right font-serif tabular-nums text-muted-foreground">{i + 1}</span>
                  <span className="rounded-lg bg-muted/70 px-3 py-2">{s}</span>
                </li>
              ))}
              <li className="pl-7 font-hand text-[20px] leading-none text-primary">그리고 다시 1번으로</li>
            </ol>
          </NoteCard>
          <NoteCard n={3} title="다음 걸음" lead="지금 연락해도 괜찮은지, 괜찮다면 언제 어떤 말로 시작할지. 상대의 성향에 맞춰 첫 메시지 초안까지 적어요.">
            <div className="flex flex-col items-end gap-1">
              <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <span className="size-1.5 rounded-full bg-series-me" aria-hidden />첫 메시지 초안
              </span>
              <p className="rounded-lg rounded-tr-sm bg-bubble-me px-3 py-2 text-[15px] leading-6">
                잘 지내? 지난번엔 내가 얘기를 자꾸 미뤘던 것 같아. 그때 하고 싶었던 말, 이제라도 듣고 싶어.
              </p>
            </div>
          </NoteCard>
        </ol>
        <div className="flex flex-col gap-3">
          <Link href="/analyze" className={startButton}>무료로 1장 읽어 보기</Link>
          <p className="text-[14px] leading-6 text-muted-foreground">
            1장은 무료로 끝까지 읽고, 나머지 장은 {PRICE_LABEL}이에요. 다시 만날 수 있다고 약속하지는 않아요. 지금 할 수 있는 가장 나은 걸음을 솔직하게 적어요.
          </p>
        </div>
        {/* 후기: 3개 이상 모였을 때만 (1~2개를 크게 띄우면 오히려 썰렁해 보인다) */}
        {reviews.length >= 3 && <ReviewQuotes reviews={reviews} title="리포트를 받아 본 사람들" className="md:grid md:grid-cols-1" />}
      </section>

      <Band />

      {/* 타로 */}
      <section className={`${sec} gap-5`}>
        <div className="flex items-end justify-between gap-4">
          <SectionHead kicker="이별 타로" title="카드에게 물어보고 싶다면" />
          <MoreLink href="/tarot">전체</MoreLink>
        </div>
        <div className="flex flex-col gap-5 md:grid md:grid-cols-2">
        <Link href="/tarot" className="group overflow-hidden rounded-2xl bg-card ring-1 ring-border">
          <div className="flex h-[176px] items-center justify-center gap-3 bg-[oklch(0.94_0.025_20)]" aria-hidden>
            <div className="w-[68px] -rotate-6"><TarotCard n={2} /></div>
            <div className="w-[68px] -translate-y-2"><TarotCard n={6} /></div>
            <div className="w-[68px] rotate-6"><TarotCard n={20} /></div>
          </div>
          <div className="flex flex-col gap-1 p-5">
            <span className="text-[13px] text-primary">나 · 그 사람 · 방해하는 것 · 해결책 · 미래</span>
            <span className="text-[18px] font-semibold leading-snug">우리, 다시 이어질 수 있을까</span>
            <span className="text-sm leading-6 text-muted-foreground">78장에서 다섯 장, 풀이까지 무료예요. 재미로 보는 콘텐츠예요.</span>
          </div>
        </Link>
        <div className="grid grid-cols-2 gap-3 md:gap-5 md:[&>a>div:first-child]:h-[176px]">
          {[
            { t: "그 사람의 마음", s: "지금 나를 어떻게 생각할까", n: 2 },
            { t: "나를 위한 카드", s: "지금 나는 어떻게 해야 할까", n: 17 },
          ].map((c) => (
            <Link key={c.t} href="/tarot" className="flex flex-col overflow-hidden rounded-2xl bg-card ring-1 ring-border">
              <div className="flex h-[112px] items-center justify-center bg-band" aria-hidden>
                <div className="w-[52px] rotate-3"><TarotCard n={c.n} /></div>
              </div>
              <div className="flex flex-col gap-0.5 p-4">
                <span className="text-[13px] text-primary">{c.t}</span>
                <span className="text-[15px] font-semibold leading-snug">{c.s}</span>
              </div>
            </Link>
          ))}
        </div>
        </div>
      </section>

      <Band />

      {/* 심리 노트 */}
      <section className={`${sec} gap-4`}>
        <div className="flex items-end justify-between gap-4">
          <SectionHead kicker="심리 노트" title="연애와 이별을 심리학으로" />
          <MoreLink href="/guide">{GUIDE_POSTS.length}편 전체</MoreLink>
        </div>
        <ul className="flex flex-col md:grid md:grid-cols-2 md:gap-x-12">
          {posts.map((p) => (
            <li key={p.slug} className="border-b border-border last:border-0 md:[&:nth-last-child(2)]:border-0">
              <Link href={`/guide/${p.slug}`} className="group flex items-center gap-4 py-4">
                <div className="flex min-w-0 flex-1 flex-col gap-1">
                  <span className="text-[13px] text-primary">{p.topic}</span>
                  <span className="text-[16px] font-semibold leading-snug group-hover:underline group-hover:underline-offset-4">{p.title}</span>
                  <span className="line-clamp-1 text-[14px] text-muted-foreground">{p.summary}</span>
                </div>
                <ChevronRight className="size-4 shrink-0 text-muted-foreground" strokeWidth={1.5} aria-hidden />
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <Band />

      {/* 개인정보 원칙 */}
      <section className={`${sec} gap-5 md:grid md:grid-cols-[1fr_1.4fr] md:gap-16`}>
        <SectionHead kicker="약속" title="대화는 이렇게 다뤄요" />
        <div className="flex flex-col gap-5">
        <ul className="flex flex-col gap-4">
          {PRIVACY_POINTS.map(({ icon: Icon, text }) => (
            <li key={text} className="flex gap-3 text-[15px] leading-7 text-secondary-foreground">
              <Icon className="mt-1.5 size-4 shrink-0 text-muted-foreground" strokeWidth={1.5} aria-hidden />
              <span>{text}</span>
            </li>
          ))}
        </ul>
        <p className="text-sm leading-6 text-muted-foreground">
          진단이나 상담을 대신하지 않아요. 주고받은 대화에서 보이는 경향을 정리한 거라, 대화 밖의 사정은 담기지 않아요.
        </p>
        </div>
      </section>

      <Band />

      {/* 마무리 */}
      <section className={`${sec} gap-4 md:flex-row md:items-center md:justify-between`}>
        <div className="flex flex-col gap-2">
          <p className="font-serif text-[24px] font-bold leading-snug md:text-[30px]">준비물은 카톡 대화 파일 하나예요</p>
          <p className="text-[15px] leading-6 text-muted-foreground">대화방 설정에서 대화 내보내기 후 여기에 올리면 돼요. 2분쯤 걸려요.</p>
        </div>
        <Link href="/analyze" className={startButton}>무료로 1장 읽어 보기</Link>
      </section>
    </AppShell>
  );
}
