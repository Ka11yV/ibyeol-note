/**
 * 심리 노트: 관계를 끝내는 네 가지 말버릇 (가트먼의 네 기수).
 * 근거: Gottman & Levenson 1992, Gottman 1994, Gottman & Levenson 2002(이혼 시점 예측, 같은 14년 자료).
 * 해독제는 가트먼 연구소의 임상 지침으로 소개한다(연구 결과처럼 쓰지 않는다). 수치는 원문에서 확인한 것만.
 */
import type { Metadata } from "next";
import {
  AnalyzeCta, ArticleShell, H2, Marked, P, Paper, References,
} from "@/components/guide/article";
import { FourHorsemenDoodle } from "@/components/guide/post-doodles";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  alternates: { canonical: "/guide/four-horsemen" },
  openGraph: { type: "article", siteName: "이별노트", locale: "ko_KR", title: "관계를 끝내는 네 가지 말버릇", description: "비난, 경멸, 방어, 담쌓기. 가트먼 연구가 찾은 이별의 신호가 카톡에서 어떻게 보이는지.", images: [{ url: "/og/guide-four-horsemen.png", width: 1200, height: 630 }] },
  title: "관계를 끝내는 네 가지 말버릇: 비난, 경멸, 방어, 담쌓기 — 이별노트",
  description:
    "40년 넘게 커플을 관찰한 가트먼 연구가 찾은, 이별을 예고하는 네 가지 대화 방식. 카톡에서 실제로 어떻게 보이는지, 대신 무엇을 말하면 좋은지 정리했어요.",
};

interface Horseman { name: string; what: string; bad: string; antidote: string; good: string }

const HORSEMEN: Horseman[] = [
  {
    name: "비난",
    what: "행동이 아니라 사람을 탓해요. \"너는 항상\", \"너는 절대\"로 시작하는 말이에요.",
    bad: "너는 항상 이런 식이야. 나한테 관심이 없잖아",
    antidote: "부드럽게 시작하기: 내 감정과 바라는 것을 말해요.",
    good: "오늘 연락이 없어서 좀 서운했어. 바쁘면 한 줄만 남겨 주면 좋겠어",
  },
  {
    name: "경멸",
    what: "상대를 깎아내리고 비웃어요. 비꼬기, 조롱, 무시하는 말투예요. 네 가지 중 가장 해로워요.",
    bad: "ㅋ 그래 너는 원래 그 정도지 뭐",
    antidote: "고마움을 표현하기: 상대의 좋은 점을 일부러 찾아 말로 해요.",
    good: "그래도 어제 먼저 연락해 준 건 고마웠어",
  },
  {
    name: "방어",
    what: "지적을 받으면 변명하거나 되받아쳐요. \"나만 그래? 너도 그랬잖아\"예요.",
    bad: "그건 네가 먼저 그랬으니까 그런 거지",
    antidote: "내 몫을 인정하기: 작은 부분이라도 책임을 받아들여요.",
    good: "맞아, 내가 답을 너무 늦게 한 건 미안해",
  },
  {
    name: "담쌓기",
    what: "대화를 끊고 반응하지 않아요. 읽고 답하지 않거나, \"됐어\", \"알아서 해\"로 닫아요.",
    bad: "됐어",
    antidote: "잠시 멈추고 돌아오기: 진정할 시간을 갖되, 돌아오겠다고 말해요.",
    good: "지금은 내가 너무 흥분해서, 30분만 쉬었다가 다시 얘기하자",
  },
];

const REFS = [
  "Gottman, J. M., & Levenson, R. W. (1992). Marital processes predictive of later dissolution: Behavior, physiology, and health. Journal of Personality and Social Psychology, 63(2), 221–233.",
  "Gottman, J. M. (1994). What predicts divorce? The relationship between marital processes and marital outcomes. Lawrence Erlbaum Associates.",
  "Gottman, J. M., & Levenson, R. W. (2002). A two-factor model for predicting when a couple will divorce: Exploratory analyses using 14-year longitudinal data. Family Process, 41(1), 83–96.",
  "Gottman, J. M., & Silver, N. (1999). The seven principles for making marriage work. Crown.",
];

function Bubble({ text, tone }: { text: string; tone: "bad" | "good" }) {
  return (
    <p className={cn(
      "w-fit max-w-[90%] rounded-lg px-3 py-2 text-[15px] leading-6",
      tone === "bad" ? "rounded-tl-sm bg-bubble-partner" : "self-end rounded-tr-sm bg-bubble-me",
    )}>{text}</p>
  );
}

export default function FourHorsemenPost() {
  return (
    <ArticleShell slug="four-horsemen" kicker="심리 노트 · 갈등" title="관계를 끝내는 네 가지 말버릇">
      <Paper tilt className="mb-4 mt-6">
        <blockquote className="flex flex-col gap-3 font-serif text-[20px] leading-9 md:text-[22px]">
          <p>관계는 큰 싸움 한 번으로 끝나지 않아요.</p>
          <p className="text-secondary-foreground">작은 말버릇이 쌓여서, 어느 날 돌아올 수 없는 곳에 와 있어요.</p>
        </blockquote>
      </Paper>

      <FourHorsemenDoodle />

      <H2>가트먼이 찾은 네 가지</H2>
      <P>
        심리학자 존 가트먼은 커플이 갈등을 이야기하는 모습을 실험실에서 관찰하고, 그 커플들을 오랜 기간 추적했어요.
        그리고 <Marked>어떤 대화 방식이 나중의 이별을 예고하는지</Marked> 찾아냈어요(Gottman &amp; Levenson, 1992; Gottman, 1994).
        가트먼은 이 네 가지를 종말을 알리는 &lsquo;네 기수&rsquo;라고 불렀어요.
      </P>
      <P>
        같은 커플들을 14년 동안 추적한 분석에서는, 갈등할 때 이 네 가지가 많이 나타난 커플일수록 비교적 이른 시기에 헤어지는 경향을 보였어요(Gottman &amp; Levenson, 2002).
        네 가지 중 가장 해로운 것으로 꼽힌 건 경멸이에요.
      </P>

      <H2>카톡에서 보이는 네 가지, 그리고 대신 쓸 말</H2>
      <P>아래 예시 대화는 이해를 돕기 위해 지어낸 문장이에요. 대신 쓸 말은 가트먼 연구소가 제안하는 &lsquo;해독제&rsquo;를 바탕으로 했어요.</P>
      <ol className="flex flex-col gap-10">
        {HORSEMEN.map((h, i) => (
          <li key={h.name} className="flex flex-col gap-4">
            <div className="flex items-baseline gap-3">
              <span className="font-serif text-2xl tabular-nums text-primary">{i + 1}</span>
              <h3 className="font-serif text-[24px] leading-snug">{h.name}</h3>
            </div>
            <p className="text-[17px] leading-8 text-secondary-foreground">{h.what}</p>
            <div className="paper relative flex flex-col gap-3 rounded-[4px] py-6 pl-[calc(var(--margin-x)+16px)] pr-5">
              <span className="text-xs text-muted-foreground">이렇게 말하면</span>
              <Bubble text={h.bad} tone="bad" />
              <span className="pt-2 font-hand text-[22px] leading-none text-primary">{h.antidote}</span>
              <Bubble text={h.good} tone="good" />
            </div>
          </li>
        ))}
      </ol>

      <H2>헤어진 뒤에도 이 말버릇은 남아요</H2>
      <P>
        이별 직후의 메시지에는 네 가지가 더 짙게 나타나요. 지난 일을 탓하는 장문(비난), 비꼬는 한마디(경멸), &ldquo;나만 잘못했어?&rdquo;(방어), 그리고 아무 반응 없음(담쌓기).
        다시 대화하게 된다면, 그 대화가 예전과 달라졌다는 걸 보여 주는 가장 확실한 방법은 이 네 가지가 사라진 말투예요.
      </P>
      <p className="font-hand text-[26px] leading-9 text-primary">무엇을 말하느냐보다, 어떻게 말하느냐가 남아요.</p>

      <AnalyzeCta
        title="우리 대화에는 어떤 말버릇이 있었을까요"
        body="카톡 대화를 올리면 비난, 경멸, 방어, 담쌓기가 언제 어떤 말로 나타났는지 실제 말풍선으로 찾아 드려요. 연결을 바라는 신호에 어떻게 반응했는지, 회복 시도가 있었는지도 함께요. 대화는 이 기기 안에서 읽고 서버에 저장하지 않아요."
      />
      <References items={REFS} />
    </ArticleShell>
  );
}
