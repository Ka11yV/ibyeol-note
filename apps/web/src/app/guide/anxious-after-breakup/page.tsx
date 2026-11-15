/**
 * 심리 노트: 불안형 애착 — 이별 뒤 왜 나만 이렇게 힘들까.
 * 근거: 항의 행동(Bowlby), 과활성화 전략(Mikulincer & Shaver 2007), 회복이 늦어짐(Sbarra 2006),
 * 이별 생각이 멈추지 않음(Mikulincer 외 2004), SNS 확인(Marshall 2012).
 * 쓰지 않는 것: 불안형을 '집착형'으로 낙인찍기, 재회 약속.
 */
import type { Metadata } from "next";
import {
  AnalyzeCta, ArticleShell, Finding, H2, Marked, P, Paper, References,
} from "@/components/guide/article";
import { AnxiousLoopDoodle } from "@/components/guide/post-doodles";

export const metadata: Metadata = {
  alternates: { canonical: "/guide/anxious-after-breakup" },
  openGraph: { type: "article", siteName: "이별노트", locale: "ko_KR", title: "불안형 애착: 이별 뒤 왜 나만 이렇게 힘들까", description: "확인하고 싶고, 대화를 다시 읽고, 한 번만 더 연락하고 싶은 마음. 불안형이 이별 뒤 더 힘든 이유.", images: [{ url: "/og/guide-anxious-after-breakup.png", width: 1200, height: 630 }] },
  title: "불안형 애착: 이별 뒤 왜 나만 이렇게 힘들까 — 이별노트",
  description:
    "확인하고 싶고, 밤마다 대화를 다시 읽고, 한 번만 더 연락하고 싶은 마음. 불안형 애착이 이별 뒤 더 힘든 이유와, 그 마음을 다루는 법을 연구로 정리했어요.",
};

const SIGNS = [
  ["확인", "프로필 사진, 상태 메시지, 마지막 접속 시간을 하루에도 몇 번씩 봐요"],
  ["되감기", "지난 대화를 처음부터 다시 읽으며 어디서 틀어졌는지 찾아요"],
  ["한 번만 더", "한 번만 더 이야기하면 달라질 것 같아서 메시지를 쓰고 지워요"],
  ["내 탓", "내가 너무 많이 원해서, 내가 부족해서 떠난 것 같아요"],
];

const STEPS = [
  {
    t: "충동과 행동 사이에 시간을 두기",
    d: "연락하고 싶은 마음이 들면 바로 행동하지 말고 하루만 미뤄요. 불안이 가장 클 때 보낸 말은 대부분 확인하거나 붙잡는 말이 되고, 다음 날 후회로 돌아와요.",
  },
  {
    t: "확인하는 길을 막아 두기",
    d: "프로필과 대화방을 첫 화면에서 치우고, 알림을 꺼요. 확인은 잠깐 안심을 주지만 곧 다시 확인하고 싶어지는 고리를 만들어요.",
  },
  {
    t: "불안을 다른 사람에게 나누기",
    d: "애착 연구에서 안정적인 사람들이 이별을 잘 지나가는 방법은 친구와 가족에게 기대는 것이었어요. 그 사람에게 향하던 마음의 일부를 믿을 수 있는 사람에게 옮겨요.",
  },
  {
    t: "무엇이 나를 불안하게 했는지 이해하기",
    d: "답이 늦을 때, 약속이 흐려질 때, 대화를 피할 때. 어떤 장면에서 불안이 커졌는지 알면 다음 관계에서, 혹은 다시 대화하게 된다면 같은 장면에서 다르게 반응할 수 있어요.",
  },
];

const REFS = [
  "Bowlby, J. (1973). Attachment and loss: Vol. 2. Separation: Anxiety and anger. Basic Books.",
  "Mikulincer, M., & Shaver, P. R. (2007). Attachment in adulthood: Structure, dynamics, and change. Guilford Press.",
  "Sbarra, D. A. (2006). Predicting the onset of emotional recovery following nonmarital relationship dissolution: Survival analyses of sadness and anger. Personality and Social Psychology Bulletin, 32(3), 298–312.",
  "Mikulincer, M., Dolev, T., & Shaver, P. R. (2004). Attachment-related strategies during thought suppression: Ironic rebounds and vulnerable self-representations. Journal of Personality and Social Psychology, 87(6), 940–956.",
  "Davis, D., Shaver, P. R., & Vernon, M. L. (2003). Physical, emotional, and behavioral reactions to breaking up: The roles of gender, age, emotional involvement, and attachment style. Personality and Social Psychology Bulletin, 29(7), 871–884.",
  "Marshall, T. C. (2012). Facebook surveillance of former romantic partners: Associations with postbreakup recovery and personal growth. Cyberpsychology, Behavior, and Social Networking, 15(10), 521–526.",
];

export default function AnxiousPost() {
  return (
    <ArticleShell slug="anxious-after-breakup" kicker="심리 노트 · 애착" title="불안형 애착: 이별 뒤 왜 나만 이렇게 힘들까">
      <Paper tilt className="mb-4 mt-6">
        <blockquote className="flex flex-col gap-3 font-serif text-[20px] leading-9 md:text-[22px]">
          <p>매달리는 건 약해서가 아니라, 연결을 지키려는 아주 오래된 반응이에요.</p>
          <p className="text-secondary-foreground">다만 이별 뒤에는 그 반응이 나를 더 아프게 해요.</p>
        </blockquote>
      </Paper>

      <AnxiousLoopDoodle />

      <P>그 사람은 잘 지내는 것 같은데 나는 하루가 멈춰 있어요. 이런 모습이 하나라도 있다면, 이 글이 도움이 될 거예요.</P>
      <dl className="grid gap-3 sm:grid-cols-2">
        {SIGNS.map(([t, d]) => (
          <div key={t} className="flex flex-col gap-1 rounded-xl bg-card p-5 ring-1 ring-border">
            <dt className="font-hand text-[24px] leading-none text-primary">{t}</dt>
            <dd className="text-[15px] leading-7 text-secondary-foreground">{d}</dd>
          </div>
        ))}
      </dl>

      <H2>불안형 애착이란</H2>
      <P>
        애착 연구는 연인 관계를 두 축으로 봐요. 가까워지면 불편한 정도(회피)와, <Marked>버림받을까 걱정하는 정도(불안)</Marked>예요.
        불안이 높은 사람은 관계가 흔들린다고 느끼면 그 신호를 크게 받아들이고, 상대에게 더 가까이 다가가 확인하려고 해요.
        연구자들은 이걸 애착 체계를 세게 켜는 &lsquo;과활성화 전략&rsquo;이라고 불러요(Mikulincer &amp; Shaver, 2007).
      </P>
      <P>
        애착 이론을 만든 볼비는 아이가 부모와 떨어질 때 울고 매달리는 모습을 &lsquo;항의 행동&rsquo;이라고 불렀어요.
        연결을 되찾으려는 자연스러운 반응이에요(Bowlby, 1973). 이별 뒤의 확인과 연락도 같은 뿌리를 가지고 있어요.
      </P>

      <H2>연구로 본 불안형의 이별</H2>
      <ol className="flex flex-col gap-8">
        <Finding n={1} title="슬픔에서 회복하는 데 더 오래 걸려요" source="Sbarra, 2006">
          <p>
            최근 이별한 사람들의 감정을 4주 동안 매일 기록한 연구에서, 애착 불안(관계에 대한 집착)이 높을수록 연구 기간 안에 슬픔이 회복될 가능성이 낮았어요.
            반대로 이별을 받아들이는 정도가 회복을 앞당겼어요.
          </p>
        </Finding>
        <Finding n={2} title="이별 생각이 멈추지 않아요" source="Mikulincer, Dolev & Shaver, 2004">
          <p>
            이별 생각을 억누르게 한 실험에서, 불안이 높은 사람들은 이별 생각이 계속 떠올랐고 자신을 부정적으로 보는 생각도 강하게 나타났어요.
            &ldquo;내가 부족해서&rdquo;라는 생각이 떠나지 않는 건 의지의 문제가 아니라 이 성향의 특징이에요.
          </p>
        </Finding>
        <Finding n={3} title="확인할수록 더 오래 아파요" source="Marshall, 2012">
          <p>
            헤어진 상대의 SNS를 자주 확인한 사람일수록 그리움과 괴로움이 더 컸고, 이별을 통해 성장하는 정도는 더 낮았어요.
          </p>
        </Finding>
        <Finding n={4} title="안정적인 사람들은 사람에게 기대요" source="Davis 외, 2003">
          <p>
            5,000명이 넘는 사람의 이별 경험을 조사한 연구에서, 애착이 안정적인 사람일수록 친구와 가족을 기댈 곳으로 삼아 이별을 지나갔어요.
            반면 불안이 높을수록 술이나 약물처럼 몸을 해치는 방법에 기대는 경향이 있었어요.
          </p>
        </Finding>
      </ol>

      <H2>매달림이 관계를 더 멀게 만드는 이유</H2>
      <P>
        항의 행동은 연결을 되찾으려는 반응이지만, 이별 뒤에는 상대에게 압박으로 느껴지기 쉬워요.
        특히 거리를 두는 성향의 상대라면 다가갈수록 더 물러나요. <Marked>불안이 시키는 연락은 내가 가장 원하는 것을 가장 멀리 보내곤 해요.</Marked>
      </P>
      <p className="font-hand text-[26px] leading-9 text-primary">불안은 진짜예요. 하지만 불안이 하는 말이 다 사실은 아니에요.</p>

      <H2>불안을 다루는 네 가지 방법</H2>
      <ol className="flex flex-col gap-6">
        {STEPS.map((x, i) => (
          <li key={x.t} className="grid grid-cols-[28px_1fr] gap-x-3 gap-y-1">
            <span className="font-serif text-2xl leading-8 tabular-nums text-primary">{i + 1}</span>
            <h3 className="font-serif text-xl leading-8">{x.t}</h3>
            <p className="col-start-2 text-[17px] leading-8 text-secondary-foreground">{x.d}</p>
          </li>
        ))}
      </ol>

      <H2>불안형이어서 사랑을 못 하는 게 아니에요</H2>
      <P>
        불안형은 관계에 마음을 많이 쓰는 사람이에요. 그 마음이 안정된 관계를 만나면 깊은 친밀함이 돼요.
        애착은 고정된 성격이 아니라 관계와 경험에 따라 달라져요. 불안이 어디서 커지는지 아는 것만으로도 다음 관계는 달라질 수 있어요.
      </P>

      <AnalyzeCta
        title="우리 대화에서 내 불안은 어디서 커졌을까요"
        body="카톡 대화를 올리면 두 사람의 불안·회피 정도와, 내가 확인하고 상대가 물러나는 장면이 언제 반복됐는지 실제 말풍선으로 보여 드려요. 다시 연락해도 괜찮은지, 지금은 무엇을 하면 좋을지도 함께 적어요. 대화는 이 기기 안에서 읽고 서버에 저장하지 않아요."
      />
      <References items={REFS} />
    </ArticleShell>
  );
}
