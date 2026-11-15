/**
 * 노컨택 가이드 (검색으로 들어오는 입구). 원문: docs/guide/01-no-contact.md
 * 원칙: 노컨택을 재회 기술로 팔지 않는다. 재회를 약속하지 않고, 상대가 거절·차단했으면 그 결정을 존중하라고 쓴다.
 * 노트 디자인: 첫 문장만 테이프 붙인 종이(한 장면), 나머지는 조용한 읽기 화면. 펜 밑줄은 핵심 문장 몇 곳에만.
 */
import type { Metadata } from "next";
import Link from "next/link";
import { Check } from "lucide-react";
import { SiteFooter } from "@/components/legal/site-footer";
import { buttonVariants } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "노컨택, 정확히 무엇을 하는 걸까요 — 이별노트",
  description:
    "헤어진 뒤 노컨택은 상대를 움직이는 기술이 아니라 내가 회복하는 기간이에요. 왜 필요한지, 얼마나 해야 하는지, 커뮤니티 속설은 사실인지 연구를 바탕으로 정리했어요.",
};

function H2({ children }: { children: React.ReactNode }) {
  return <h2 className="pt-6 font-serif text-[26px] leading-snug md:text-[30px]">{children}</h2>;
}

function P({ children }: { children: React.ReactNode }) {
  return <p className="text-[17px] leading-8 text-secondary-foreground">{children}</p>;
}

/** 핵심 문장: 장미색 펜 밑줄. 줄이 바뀌어도 따라가도록 SVG 대신 글자 밑줄로 그린다 */
function Marked({ children }: { children: React.ReactNode }) {
  return (
    <strong className="font-medium text-foreground underline decoration-primary/80 decoration-2 underline-offset-[7px] [text-decoration-skip-ink:none]">
      {children}
    </strong>
  );
}

const MYTHS = [
  {
    q: "30일만 참으면 상대가 먼저 연락 와요",
    a: "정해진 기간이 지나면 상대가 돌아온다는 연구 근거는 없어요. 21일, 30일, 60일 같은 숫자는 대부분 경험담에서 나온 말이에요. 상대가 연락할지는 상대의 마음과 상황에 달려 있어서, 아무도 약속할 수 없어요.",
  },
  {
    q: "노컨택을 해야 상대가 아쉬워해요",
    a: "그럴 수도, 아닐 수도 있어요. 문제는 노컨택의 목적이 '상대의 반응'이 되는 순간이에요. 그러면 하루하루가 상대의 연락을 기다리는 시간이 되고, 마음은 오히려 더 그 사람에게 묶여요. 상대가 연락하지 않으면 노컨택이 실패한 것처럼 느껴지기도 하고요.",
  },
  {
    q: "노컨택은 밀당이에요",
    a: "아니에요. 노컨택은 상대에게 보내는 신호가 아니라 나를 위한 시간이에요. 상대에게 무언가를 보여 주려는 순간, 그건 노컨택이 아니라 다른 방식의 연락이 돼요.",
  },
];

const READY = [
  "하루 중 그 사람을 확인하고 싶은 순간이 눈에 띄게 줄었어요",
  "연락을 보냈는데 답이 없어도, 내 하루가 무너지지 않을 것 같아요",
  "아침에 눈 뜨자마자 그 사람이 먼저 떠오르지 않는 날이 생겼어요",
  "그 사람이 없는 내 계획이 조금씩 생기고 있어요",
];

const REFS = [
  "Fisher, H. E., Brown, L. L., Aron, A., Strong, G., & Mashek, D. (2010). Reward, addiction, and emotion regulation systems associated with rejection in love. Journal of Neurophysiology, 104(1), 51–60.",
  "Kross, E., Berman, M. G., Mischel, W., Smith, E. E., & Wager, T. D. (2011). Social rejection shares somatosensory representations with physical pain. PNAS, 108(15), 6270–6275.",
  "Marshall, T. C. (2012). Facebook surveillance of former romantic partners: Associations with postbreakup recovery and personal growth. Cyberpsychology, Behavior, and Social Networking, 15(10), 521–526.",
];

export default function NoContactGuide() {
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-2xl flex-col overflow-x-clip px-5 md:px-8">
      <header className="flex items-center justify-between py-5">
        <Link href="/" className="font-serif text-lg">이별노트</Link>
        <Link href="/analyze" className="text-sm text-muted-foreground transition-colors hover:text-foreground">내 대화 올리기</Link>
      </header>

      <main className="flex flex-col gap-6 pb-8">
        <div className="flex flex-col gap-3 pt-6">
          <span className="font-hand text-[22px] leading-none text-primary">이별 노트 · 노컨택 1</span>
          <h1 className="font-serif text-[36px] leading-[1.25] md:text-[48px]">노컨택, 정확히 무엇을 하는 걸까요</h1>
        </div>

        <figure className="paper relative mb-4 mt-6 rounded-[4px] py-8 pl-[calc(var(--margin-x)+16px)] pr-6 md:-rotate-[0.8deg]">
          <span className="tape" aria-hidden />
          <blockquote className="flex flex-col gap-3 font-serif text-[20px] leading-9 md:text-[22px]">
            <p>노컨택은 상대를 움직이는 기술이 아니라, 내가 회복하는 기간이에요.</p>
            <p className="text-secondary-foreground">
              그리고 다시 만날 가능성이 있다면, 그 가능성을 지켜 주는 것도 결국 이 기간이에요.
            </p>
          </blockquote>
        </figure>

        <H2>노컨택이란</H2>
        <P>
          헤어진 뒤 일정 기간 <Marked>먼저 연락하지 않고, 상대의 소식도 찾아보지 않는 것</Marked>이에요.
        </P>
        <P>
          많은 사람이 앞의 절반만 기억해요. 메시지는 안 보내도 프로필 사진, 상태 메시지, 인스타 스토리는 매일 확인하죠.
          그런데 노컨택의 핵심은 오히려 뒤쪽이에요.
        </P>
        <dl className="grid gap-3 sm:grid-cols-2">
          {[
            ["먼저 연락하지 않기", "메시지, 전화, 술 마신 뒤의 연락, \"잘 지내?\" 한 줄까지"],
            ["확인하지 않기", "프로필, 상태 메시지, SNS, 지인을 통해 듣는 소식"],
          ].map(([t, d]) => (
            <div key={t} className="flex flex-col gap-1 rounded-xl bg-card p-5 ring-1 ring-border">
              <dt className="font-serif text-lg">{t}</dt>
              <dd className="text-[15px] leading-7 text-muted-foreground">{d}</dd>
            </div>
          ))}
        </dl>

        <H2>왜 이렇게까지 해야 할까요</H2>
        <P>이별 뒤에 마음이 이상할 만큼 그 사람에게 끌리는 데에는 이유가 있어요.</P>
        <ol className="flex flex-col gap-6">
          {[
            {
              t: "뇌가 금단처럼 반응해요",
              d: "막 이별한 사람들의 뇌를 촬영한 연구에서, 헤어진 상대의 사진을 볼 때 보상과 갈망을 담당하는 영역이 강하게 활성화됐어요. 중독 물질을 원할 때 반응하는 영역과 겹치는 곳이에요. \"한 번만 연락하면 괜찮아질 것 같은\" 마음은 의지가 약해서가 아니라 뇌가 그렇게 반응하기 때문이에요.",
              src: "Fisher 외, 2010",
            },
            {
              t: "마음의 아픔은 실제 통증과 비슷하게 처리돼요",
              d: "원치 않는 이별을 겪은 사람이 상대의 사진을 볼 때, 몸이 아플 때 반응하는 뇌 영역 일부가 함께 활성화됐다는 연구도 있어요.",
              src: "Kross 외, 2011",
            },
            {
              t: "확인할수록 더 오래 아파요",
              d: "헤어진 상대의 SNS를 자주 확인한 사람일수록 그리움과 괴로움이 더 컸고, 이별에서 회복하며 성장하는 정도는 더 낮았어요. 확인하는 순간에는 잠깐 안심이 되지만, 곧 다시 확인하고 싶어지는 고리에 빠지기 쉬워요.",
              src: "Marshall, 2012",
            },
          ].map((x, i) => (
            <li key={x.t} className="grid grid-cols-[28px_1fr] gap-x-3 gap-y-1">
              <span className="font-serif text-2xl leading-8 tabular-nums text-primary">{i + 1}</span>
              <h3 className="font-serif text-xl leading-8">{x.t}</h3>
              <p className="col-start-2 text-[17px] leading-8 text-secondary-foreground">{x.d}</p>
              <span className="col-start-2 text-xs text-muted-foreground">{x.src}</span>
            </li>
          ))}
        </ol>
        <p className="font-hand text-[26px] leading-9 text-primary">
          그래서 노컨택은 상처에 붙이는 반창고 같은 거예요. 계속 떼어 보면 낫지 않아요.
        </p>

        <H2>커뮤니티에서 자주 듣는 말, 사실일까요</H2>
        <div className="flex flex-col divide-y divide-border border-y border-border">
          {MYTHS.map((m) => (
            <div key={m.q} className="flex flex-col gap-2 py-5">
              <p className="font-serif text-lg leading-7">“{m.q}”</p>
              <p className="text-[16px] leading-7 text-secondary-foreground">{m.a}</p>
            </div>
          ))}
        </div>

        <H2>다시 만나고 싶다면</H2>
        <P>솔직하게 말하면, 다시 만날 수 있을지는 노컨택으로 정해지지 않아요.</P>
        <P>
          다만 이건 말할 수 있어요. 두 사람이 다시 이야기를 나누려면, 적어도 한쪽이 감정에 휩쓸리지 않은 상태여야 해요.
          이별 직후의 연락은 대부분 붙잡거나, 따지거나, 확인하려는 말이 되고, 그런 대화는 같은 자리에서 또 멈추기 쉬워요.
          노컨택은 <Marked>그 대화를 할 수 있는 내가 되는 시간</Marked>이에요.
        </P>
        <div className="rounded-xl bg-muted/70 p-5">
          <p className="text-[16px] leading-7">
            <b className="font-medium">상대가 연락하지 말라고 했거나, 차단했다면</b> 노컨택은 &lsquo;기다리는 기간&rsquo;이 아니라 그 결정을
            존중하는 방법이에요. 그때는 다시 연락할 시점을 재기보다, 내 회복에 이 시간을 써 주세요.
          </p>
        </div>

        <H2>얼마나 해야 할까요</H2>
        <P>정해진 날짜보다 내 마음의 상태가 기준이에요. 이런 신호가 보이면 마음이 자리를 찾고 있는 거예요.</P>
        <ul className="flex flex-col gap-3">
          {READY.map((t) => (
            <li key={t} className="flex gap-3 text-[17px] leading-8">
              <Check className="mt-2 size-4 shrink-0 text-primary" strokeWidth={2} aria-hidden />
              <span>{t}</span>
            </li>
          ))}
        </ul>
        <P>이 중 하나도 해당하지 않는다면, 아직은 연락할 때가 아니라 나를 돌볼 때예요.</P>

        <H2>노컨택이 맞지 않을 때</H2>
        <ul className="flex flex-col gap-4">
          {[
            ["같은 직장, 같은 수업처럼 매일 봐야 할 때", "완전한 노컨택 대신, 꼭 필요한 일 이야기만 짧고 정중하게 하는 '최소 연락'이 현실적이에요."],
            ["같이 살던 집, 맡긴 물건처럼 정리할 일이 남았을 때", "정리할 것만 한 번에 정리하고, 감정 이야기는 꺼내지 않아요."],
            ["폭력, 협박, 지나친 통제가 있었던 관계였다면", "노컨택보다 안전이 먼저예요. 혼자 감당하지 말고 여성긴급전화 1366이나 경찰 112에 도움을 요청하세요."],
          ].map(([t, d]) => (
            <li key={t} className="flex flex-col gap-1">
              <span className="font-medium text-[17px] leading-7">{t}</span>
              <span className="text-[16px] leading-7 text-secondary-foreground">{d}</span>
            </li>
          ))}
        </ul>

        <section className="paper relative mt-10 flex flex-col gap-2 rounded-[4px] py-7 pl-[calc(var(--margin-x)+16px)] pr-6">
          <span className="tape" aria-hidden />
          <h2 className="font-hand text-[26px] leading-none text-primary">오늘 할 수 있는 것 하나</h2>
          <p className="text-[17px] leading-8">
            그 사람의 프로필과 대화방을 휴대폰 첫 화면에서 보이지 않는 곳으로 옮겨 두세요. 지우지 않아도 괜찮아요.
            손이 먼저 가는 길만 한 번 막아 두는 거예요.
          </p>
        </section>

        <section className="mt-10 flex flex-col gap-4 border-t border-border pt-8">
          <h2 className="font-serif text-[24px] leading-snug">우리 대화에서는 무엇이 반복됐을까요</h2>
          <p className="text-[16px] leading-7 text-secondary-foreground">
            노컨택 기간은 지난 대화를 차분히 다시 읽기 좋은 때이기도 해요. 카톡 대화를 올리면 두 사람이 자꾸 멈췄던 장면을 찾아
            이유를 적어 드려요. 대화는 이 기기 안에서 읽고, 서버에 저장하지 않아요.
          </p>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
            <Link href="/analyze" className={buttonVariants({ size: "lg", className: "h-12 rounded-full px-7 text-base" })}>
              내 대화 올리기
            </Link>
            <Link href="/sample" className="text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline">
              리포트 예시 보기
            </Link>
          </div>
        </section>

        <p className="mt-6 rounded-xl bg-muted/70 p-5 text-[15px] leading-7">
          많이 힘들고 나쁜 생각이 들 때는 혼자 버티지 마세요. 자살예방상담전화 <b className="font-medium">109</b>,
          정신건강위기상담전화 <b className="font-medium">1577-0199</b>에서 24시간 이야기를 들어 줘요.
        </p>

        <section className="mt-6 flex flex-col gap-3">
          <h2 className="text-sm font-medium text-muted-foreground">참고한 연구</h2>
          <ul className="flex flex-col gap-2 text-xs leading-5 text-muted-foreground">
            {REFS.map((r) => <li key={r}>{r}</li>)}
          </ul>
        </section>
      </main>
      <div className="mt-10"><SiteFooter /></div>
    </div>
  );
}
