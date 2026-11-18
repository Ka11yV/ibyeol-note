/**
 * 심리 노트: 회피형은 왜 싸우면 잠수를 탈까 (연애 중 갈등에서의 담쌓기·철회).
 * 근거: Overall 외 2013(커플 180쌍 관찰 — 회피 성향이 높은 사람은 변화를 요구받을 때 화와 철회가 커지고, 상대가 요구를 부드럽게 하면 줄어듦),
 *       Dozier & Kobak 1992(대학생 50명 — 감정을 꺼 두는 사람도 이별·거절 질문에 피부 전도가 크게 올라감),
 *       Christensen & Heavey 1990(부부 31쌍 — 누구든 상대가 바라는 변화를 이야기할 때 더 물러남),
 *       Gottman & Krokoff 1989(다툼 자체보다 방어·고집·대화에서 물러나기가 3년 뒤 만족 하락을 예측),
 *       Gottman & Levenson 1992(부부 73쌍 — 물러나기 등을 보인 커플이 4년 뒤 헤어질 위험이 큼).
 * 원칙: '심박 100', '20분' 같은 수치는 가트먼의 대중서·연구소 권고로 밝히고 연구 결과로 쓰지 않는다. 사람을 진단하지 않는다(본문은 '회피 쪽 마음이 강한 사람').
 *       잠수를 견디라고 하지 않는다. 헤어진 뒤 상대가 차단·거절했다면 연락하지 않는다.
 */
import type { Metadata } from "next";
import Link from "next/link";
import {
  AnalyzeCta, ArticleShell, Finding, H2, Marked, P, Paper, References,
} from "@/components/guide/article";
import { SilentWallDoodle } from "@/components/guide/post-doodles";

const TITLE = "회피형은 왜 싸우면 잠수를 탈까";
const DESC = "싸우기만 하면 연락이 끊기고 대답이 없어지는 사람, 마음이 없어서일까요? 갈등 앞에서 입을 닫는 이유와, 그 고리를 덜 아프게 끊는 법을 연구로 정리했어요.";

export const metadata: Metadata = {
  alternates: { canonical: "/guide/avoidant-silent-treatment" },
  openGraph: { type: "article", siteName: "이별노트", locale: "ko_KR", title: TITLE, description: DESC, images: [{ url: "/og/guide-avoidant-silent-treatment.png", width: 1200, height: 630 }] },
  title: `${TITLE} — 이별노트`,
  description: DESC,
};

const WHY = [
  {
    title: "바꿔 달라는 말 앞에서 문을 닫아요",
    body: "커플 180쌍이 서로 바뀌었으면 하는 점을 이야기하는 장면을 녹화해 분석했어요. 회피 성향이 높은 사람은 자기가 변화를 요구받는 쪽일 때 화가 더 나고, 대화에서 더 물러났어요. 그 사람에게 갈등은 '함께 풀 문제'보다 '나를 바꾸려는 압박'으로 먼저 느껴지기 쉬워요.",
    source: "Overall 외, 2013",
  },
  {
    title: "조용한 게 아니라 버티는 중일 수 있어요",
    body: "감정을 꺼 두는 방식(비활성화)을 주로 쓰는 대학생들에게 이별·거절에 관한 질문을 했더니, 겉으로는 담담했지만 피부 전도(긴장하면 올라가는 몸의 반응)가 크게 올랐어요. 잠수는 무관심이라기보다, 넘치는 감정을 감당하는 그 사람 나름의 방식일 수 있어요.",
    source: "Dozier & Kobak, 1992",
  },
  {
    title: "누구나 몰리면 물러나요",
    body: "부부 31쌍의 대화에서, 남편이든 아내든 상대가 원하는 변화를 이야기할 때 더 물러나고, 내가 원하는 변화를 이야기할 때 더 몰아붙였어요. 잠수는 한 사람의 성격만이 아니라, 누가 요구하고 누가 요구받는지에 따라 생기는 두 사람의 패턴이기도 해요.",
    source: "Christensen & Heavey, 1990",
  },
];

const COST = [
  {
    title: "싸움보다 대화를 끊는 게 더 해로워요",
    body: "갈등 대화를 녹화하고 3년을 따라간 연구에서, 화를 내거나 의견이 다른 것 자체는 오히려 나중의 만족과 함께 갔어요. 관계를 나빠지게 한 건 방어, 고집, 그리고 대화에서 물러나기였어요.",
    source: "Gottman & Krokoff, 1989",
  },
  {
    title: "물러나는 커플은 헤어질 위험이 컸어요",
    body: "부부 73쌍을 4년 동안 본 연구에서, 대화에서 물러나고 고집과 방어가 많았던 커플은 만족이 낮고 헤어짐을 생각하거나 실제로 별거할 위험이 컸어요. 가트먼은 이 물러남을 '담쌓기'라고 불러요.",
    source: "Gottman & Levenson, 1992",
  },
];

const TODO = [
  ["잠수 대신 '타임아웃'을 약속해요", "물러나는 쪽이라면, 말없이 사라지는 대신 \"지금은 말이 안 나와. 30분만 쉬고 다시 얘기하자\"처럼 돌아올 시간을 말해 주세요. 가트먼은 대중서와 연구소 글에서 최소 20분, 길어도 하루를 넘기지 않는 휴식을 권해요. 연구로 정해진 숫자라기보다 경험에서 나온 기준이에요."],
  ["요구를 부드럽게 꺼내요", "다가가는 쪽이라면 \"넌 왜 맨날 그래\" 대신 \"이건 네가 정해도 돼. 나는 이게 서운했어\"처럼 상대의 선택을 존중하는 말로 시작해 보세요. 앞의 180쌍 연구에서 이런 말이 회피 쪽 사람의 화와 철회를 줄였어요."],
  ["돌아왔을 때 다시 꺼내요", "쉬고 돌아왔는데 아무 일 없던 것처럼 넘어가면, 다음 싸움에서 같은 벽이 더 높아져요. 짧게라도 그때 하려던 이야기를 다시 꺼내는 것까지가 타임아웃이에요."],
];

const REFS = [
  "Overall, N. C., Simpson, J. A., & Struthers, H. (2013). Buffering attachment-related avoidance: Softening emotional and behavioral defenses during conflict discussions. Journal of Personality and Social Psychology, 104(5), 854–871.",
  "Dozier, M., & Kobak, R. R. (1992). Psychophysiology in attachment interviews: Converging evidence for deactivating strategies. Child Development, 63(6), 1473–1480.",
  "Christensen, A., & Heavey, C. L. (1990). Gender and social structure in the demand/withdraw pattern of marital conflict. Journal of Personality and Social Psychology, 59(1), 73–81.",
  "Gottman, J. M., & Krokoff, L. J. (1989). Marital interaction and satisfaction: A longitudinal view. Journal of Consulting and Clinical Psychology, 57(1), 47–52.",
  "Gottman, J. M., & Levenson, R. W. (1992). Marital processes predictive of later dissolution: Behavior, physiology, and health. Journal of Personality and Social Psychology, 63(2), 221–233.",
  "Gottman, J. M., & Silver, N. (1999). The seven principles for making marriage work. Crown.",
];

export default function AvoidantSilentTreatmentPost() {
  return (
    <ArticleShell slug="avoidant-silent-treatment" kicker="심리 노트 · 갈등" title={TITLE}>
      <Paper tilt className="mb-4 mt-6">
        <blockquote className="flex flex-col gap-3 font-serif text-[20px] leading-9 md:text-[22px]">
          <p>싸우면 잠수 타는 건, 마음이 없어서라기보다 감당이 안 돼서인 경우가 많아요.</p>
          <p className="text-secondary-foreground">하지만 이유가 있다고 해서, 기다리는 사람이 덜 아픈 건 아니에요.</p>
        </blockquote>
      </Paper>

      <SilentWallDoodle />

      <P>
        서운한 걸 겨우 꺼냈는데, 답이 없어요. 읽음 표시는 사라졌는데 몇 시간째 조용해요.
        다음 날 그 사람은 아무 일 없던 것처럼 &ldquo;밥 먹었어?&rdquo;라고 보내요. 나만 아직 어제에 서 있는 기분이에요.
      </P>
      <P>
        사람들은 이런 사람을 흔히 &lsquo;회피형&rsquo;이라고 불러요. 정확히는 애착 회피(가까워지거나 기대는 게 불편한 마음)가 강한 사람이에요.
        이런 마음은 유형처럼 딱 나뉘기보다 누구에게나 조금씩, 정도가 다르게 있어요.
      </P>

      <H2>입을 닫는 이유</H2>
      <ol className="flex flex-col gap-8">
        {WHY.map((f, i) => (
          <Finding key={f.title} n={i + 1} title={f.title} source={f.source}>
            <p>{f.body}</p>
          </Finding>
        ))}
      </ol>
      <p className="font-hand text-[26px] leading-9 text-primary">
        느끼지 않는 게 아니라, 느끼지 않으려고 문을 닫는 거예요.
      </p>

      <H2>그래도 잠수가 관계를 갉아먹는 이유</H2>
      <P>
        이유를 안다고 잠수가 괜찮아지는 건 아니에요. 가트먼의 부부 연구는 오히려 <Marked>싸우는 것보다 대화를 끊는 쪽이 관계에 더 해롭다</Marked>는 걸 보여 줘요.
      </P>
      <ol className="flex flex-col gap-8">
        {COST.map((f, i) => (
          <Finding key={f.title} n={i + 1} title={f.title} source={f.source}>
            <p>{f.body}</p>
          </Finding>
        ))}
      </ol>
      <P>
        그리고 한쪽이 물러날수록 다른 쪽은 더 다가가고, 그럴수록 벽은 높아져요. 이 고리가 왜 그렇게 아픈지는{" "}
        <Link href="/guide/anxious-avoidant-couple" className="text-primary underline underline-offset-4">회피형과 불안형</Link> 글에,
        네 가지 위험한 대화 습관은{" "}
        <Link href="/guide/four-horsemen" className="text-primary underline underline-offset-4">관계를 끝내는 네 가지 말버릇</Link>에 적어 두었어요.
      </P>

      <H2>잠수와 &lsquo;잠깐 쉬기&rsquo;는 달라요</H2>
      <P>
        감정이 넘칠 때 잠시 멈추는 건 나쁜 게 아니에요. 다른 건 <Marked>돌아온다는 약속이 있느냐</Marked>예요.
        말없이 사라지면 기다리는 사람은 버려진 것처럼 느끼고, 언제 돌아올지 알려 주면 같은 시간도 견딜 만해져요.
      </P>

      <Paper className="mt-10">
        <h2 className="font-hand text-[26px] leading-none text-primary">다음 싸움에서 해 볼 것</h2>
        <ol className="mt-3 flex flex-col gap-4">
          {TODO.map(([t, d], i) => (
            <li key={t} className="grid grid-cols-[24px_1fr] gap-x-2">
              <span className="font-serif text-xl tabular-nums text-primary">{i + 1}</span>
              <div>
                <p className="font-serif text-lg leading-8">{t}</p>
                <p className="text-[16px] leading-7 text-secondary-foreground">{d}</p>
              </div>
            </li>
          ))}
        </ol>
      </Paper>

      <P>
        이미 헤어졌고 상대가 연락하지 말라고 했거나 차단했다면, 이 글은 다음 관계를 위한 이야기로 읽어 주세요. 그때는 다시 연락하지 않는 게 맞아요.
      </P>

      <AnalyzeCta
        title="우리 대화에서 잠수는 언제 시작됐을까요"
        body="카톡 대화를 올리면 누가 다가가고 누가 물러났는지, 그 고리가 어떤 말에서 시작됐는지 실제 말풍선으로 찾아 드려요. 두 사람의 애착 신호도 함께요. 대화는 이 기기 안에서 읽고 서버에 저장하지 않아요."
      />
      <References items={REFS} />
    </ArticleShell>
  );
}
