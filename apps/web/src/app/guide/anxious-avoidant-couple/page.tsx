/**
 * 심리 노트: 회피형과 불안형은 왜 서로 끌리고, 왜 그렇게 아플까.
 * 근거: Frazier 외 1996(가상의 상대 평가 — 비슷한 애착을 가장 끌려 함, 불안·회피 짝짓기 근거 없음, 불안한 사람은 회피형 상대를 특히 꺼림),
 *       Chappell & Davis 1998(대학생 282명 — 누구나 안정형을 고르지만, 불안정한 사람은 자기와 비슷한 상대를 더 안정적으로 봄),
 *       Holmes & Johnson 2009(리뷰 — 처음 끌림은 비슷함, 오래 가는 실제 커플에서는 서로 다른 짝),
 *       Kirkpatrick & Davis 1994(354쌍 3년 — 불안-불안·회피-회피 커플은 없었음, 회피형 남성과 불안형 여성의 관계는 평가가 나빴는데도 놀랄 만큼 오래감),
 *       Millwood & Waltz 2008(147쌍 — 불안정·섞인 커플은 원하는 친밀함 차이가 크고 요구–철회가 잦음),
 *       Overall 외 2013(180쌍 — 회피 성향이 높으면 요구받을 때 철회, 부드러운 요구가 줄임),
 *       Fraley 외 2015(애착은 유형보다 정도), Simpson & Overall 2014(상대의 반응이 불안정을 누그러뜨림).
 * 원칙: '불안형과 회피형은 끌린다'를 사실로 쓰지 않는다(연구는 '첫 끌림'보다 '머무름'을 보여 줌). '불안 = 쫓는 사람'은 연구로 직접 확인 못 해 단정하지 않는다.
 *       재회를 약속하지 않는다. 사람을 유형으로 진단하지 않는다.
 */
import type { Metadata } from "next";
import Link from "next/link";
import {
  AnalyzeCta, ArticleShell, Finding, H2, Marked, P, Paper, References,
} from "@/components/guide/article";
import { ChaseLoopDoodle } from "@/components/guide/post-doodles";

const TITLE = "회피형과 불안형은 왜 서로 끌리고, 왜 그렇게 아플까";
const DESC = "불안형과 회피형은 정말 서로 끌릴까요? 연구가 보여 준 건 '첫눈에 끌림'보다 '놓지 못하고 머무름'이에요. 다가갈수록 멀어지는 고리가 왜 그렇게 아픈지, 무엇이 그 고리를 누그러뜨리는지 정리했어요.";

export const metadata: Metadata = {
  alternates: { canonical: "/guide/anxious-avoidant-couple" },
  openGraph: { type: "article", siteName: "이별노트", locale: "ko_KR", title: TITLE, description: DESC, images: [{ url: "/og/guide-anxious-avoidant-couple.png", width: 1200, height: 630 }] },
  title: `${TITLE} — 이별노트`,
  description: DESC,
};

const ATTRACT = [
  {
    title: "처음엔 오히려 꺼려요",
    body: "사람들에게 애착 성향이 다른 가상의 연인을 보여 주고 얼마나 끌리는지 물었어요. 사람들은 자기와 비슷한 상대에게 가장 끌렸고, 불안·회피끼리 끌린다는 근거는 없었어요. 불안한 사람은 오히려 회피형 상대를 특히 꺼렸어요.",
    source: "Frazier 외, 1996",
  },
  {
    title: "익숙한 모습이 '안정'처럼 보여요",
    body: "대학생 282명은 거의 모두 안정형 상대를 가장 원했어요. 그런데 불안이나 회피가 큰 사람은 자기와 비슷한 상대를 다른 사람들보다 더 안정적인 사람으로 봤어요. 우리는 낯선 안정보다 익숙한 불안을 편하게 느끼기도 해요.",
    source: "Chappell & Davis, 1998",
  },
  {
    title: "실제 커플에서는 서로 다른 짝이 남아 있어요",
    body: "진지하게 사귀는 354쌍을 3년 동안 따라갔더니, 둘 다 불안하거나 둘 다 회피적인 커플은 한 쌍도 없었어요. 그리고 회피형 남성과 불안형 여성의 관계는 두 사람 모두 관계를 나쁘게 평가했는데도 놀랄 만큼 오래갔어요. 연구를 모은 리뷰도 같은 그림이에요. 처음 끌림에서는 비슷한 사람을, 오래 이어지는 실제 커플에서는 서로 다른 짝을 보여 줘요.",
    source: "Kirkpatrick & Davis, 1994; Holmes & Johnson, 2009",
  },
];

const HURT = [
  {
    title: "원하는 거리가 너무 달라요",
    body: "커플 147쌍을 조사한 연구에서, 한쪽이나 둘 다 불안정한 애착인 커플은 안정적인 커플보다 원하는 친밀함의 차이가 컸고, 한쪽이 요구하고 한쪽이 물러나는 대화가 많았어요.",
    source: "Millwood & Waltz, 2008",
  },
  {
    title: "다가갈수록 문이 닫혀요",
    body: "커플 180쌍의 대화를 분석했더니, 회피 성향이 높은 사람은 변화를 요구받을 때 화가 나고 더 물러났어요. 불안한 쪽이 확인받고 싶어 다가갈수록, 회피하는 쪽은 압박으로 느끼고 문을 닫기 쉬워요.",
    source: "Overall 외, 2013",
  },
];

const TODO = [
  ["고리에 이름 붙이기", "\"네가 또 그런다\" 대신 \"우리 또 그 고리에 들어왔다\"라고 말해 보세요. 싸움의 상대가 서로가 아니라 고리가 되면 덜 아프게 멈출 수 있어요."],
  ["다가가는 쪽: 요구 대신 바람으로", "\"왜 연락 안 해\"보다 \"연락이 없으면 나는 불안해져. 늦어도 한마디만 해 줄래?\"처럼 내 마음과 작은 부탁 하나로요. 상대의 선택을 존중하는 말이 회피 쪽 사람의 방어를 줄였어요."],
  ["물러나는 쪽: 돌아올 시간을 말하기", "거리를 두고 싶을 때는 사라지지 말고 \"오늘은 혼자 있고 싶어, 내일 저녁에 얘기하자\"처럼 언제 돌아올지 알려 주세요. 불안한 쪽에게 가장 무서운 건 거리보다 끝을 모르는 침묵이에요."],
];

const REFS = [
  "Frazier, P. A., Byer, A. L., Fischer, A. R., Wright, D. M., & DeBord, K. A. (1996). Adult attachment style and partner choice: Correlational and experimental findings. Personal Relationships, 3(2), 117–136.",
  "Chappell, K. D., & Davis, K. E. (1998). Attachment, partner choice, and perception of romantic partners: An experimental test of the attachment-security hypothesis. Personal Relationships, 5(3), 327–342.",
  "Kirkpatrick, L. A., & Davis, K. E. (1994). Attachment style, gender, and relationship stability: A longitudinal analysis. Journal of Personality and Social Psychology, 66(3), 502–512.",
  "Holmes, B. M., & Johnson, K. R. (2009). Adult attachment and romantic partner preference: A review. Journal of Social and Personal Relationships, 26(6–7), 833–852.",
  "Millwood, M., & Waltz, J. (2008). Demand-withdraw communication in couples: An attachment perspective. Journal of Couple & Relationship Therapy, 7(4), 297–320.",
  "Overall, N. C., Simpson, J. A., & Struthers, H. (2013). Buffering attachment-related avoidance: Softening emotional and behavioral defenses during conflict discussions. Journal of Personality and Social Psychology, 104(5), 854–871.",
  "Fraley, R. C., Hudson, N. W., Heffernan, M. E., & Segal, N. (2015). Are adult attachment styles categorical or dimensional? A taxometric analysis of general and relationship-specific attachment orientations. Journal of Personality and Social Psychology, 109(2), 354–368.",
  "Simpson, J. A., & Overall, N. C. (2014). Partner buffering of attachment insecurity. Current Directions in Psychological Science, 23(1), 54–59.",
];

export default function AnxiousAvoidantCouplePost() {
  return (
    <ArticleShell slug="anxious-avoidant-couple" kicker="심리 노트 · 애착" title={TITLE}>
      <Paper tilt className="mb-4 mt-6">
        <blockquote className="flex flex-col gap-3 font-serif text-[20px] leading-9 md:text-[22px]">
          <p>불안형과 회피형은 첫눈에 끌린다기보다, 만난 뒤 서로를 놓지 못하는 쪽에 가까워요.</p>
          <p className="text-secondary-foreground">한 사람이 다가갈수록 한 사람이 물러나는 고리가, 서로의 가장 아픈 곳을 건드리기 때문이에요.</p>
        </blockquote>
      </Paper>

      <ChaseLoopDoodle />

      <P>
        연락이 뜸해지면 나는 더 자주 묻고, 그 사람은 더 짧게 답해요. 나는 서운하다고 말하고, 그 사람은 지친다고 말해요.
        헤어지자는 말이 몇 번이나 오갔는데도 이상하게 끝나지 않는 관계. 그래서 &ldquo;불안형이랑 회피형은 원래 끌린대&rdquo;라는 말이 그렇게 와닿아요.
      </P>
      <P>
        먼저 하나만요. 애착은 &lsquo;불안형&rsquo;, &lsquo;회피형&rsquo;으로 딱 나뉘는 유형이라기보다, 누구에게나 있는 불안(버려질까 걱정하는 마음)과
        회피(가까워지면 불편한 마음)의 <Marked>정도</Marked>에 가까워요(Fraley 외, 2015). 아래의 &lsquo;불안형&rsquo;, &lsquo;회피형&rsquo;은 그 마음이 큰 사람이라는 뜻이에요.
      </P>

      <H2>정말 서로 끌릴까요</H2>
      <ol className="flex flex-col gap-8">
        {ATTRACT.map((f, i) => (
          <Finding key={f.title} n={i + 1} title={f.title} source={f.source}>
            <p>{f.body}</p>
          </Finding>
        ))}
      </ol>
      <p className="font-hand text-[26px] leading-9 text-primary">
        끌려서 만났다기보다, 익숙해서 머물게 되는 거예요.
      </p>
      <P>
        불안한 사람에게 &ldquo;사랑은 원래 애태우는 것&rdquo;이 익숙하고, 회피하는 사람에게 &ldquo;나를 쫓아오는 사람&rdquo;이 익숙하다면,
        서로는 낯설지 않은 짝이 돼요. 그래서 <Marked>나쁘다고 느끼면서도 끝내기 어려운 관계</Marked>가 되기 쉬워요.
      </P>

      <H2>왜 그렇게 아플까요</H2>
      <ol className="flex flex-col gap-8">
        {HURT.map((f, i) => (
          <Finding key={f.title} n={i + 1} title={f.title} source={f.source}>
            <p>{f.body}</p>
          </Finding>
        ))}
      </ol>
      <P>
        불안한 쪽은 멀어짐에서 &lsquo;버려짐&rsquo;을 보고, 회피하는 쪽은 다가옴에서 &lsquo;삼켜짐&rsquo;을 봐요. 둘 다 자기를 지키려고 한 행동이
        상대의 가장 큰 두려움을 건드려요. 물러나는 쪽의 마음은{" "}
        <Link href="/guide/avoidant-silent-treatment" className="text-primary underline underline-offset-4">회피형은 왜 싸우면 잠수를 탈까</Link>에,
        다가가는 쪽의 마음은{" "}
        <Link href="/guide/anxious-after-breakup" className="text-primary underline underline-offset-4">불안형 애착과 이별</Link>에 더 적어 두었어요.
      </P>

      <H2>이 고리는 바뀔 수 있을까요</H2>
      <P>
        애착은 타고난 성격으로 굳어 있는 게 아니라 관계 안에서 조금씩 달라져요. 상대가 불안이나 회피를 받아 주고 누그러뜨리는 방식으로 반응하면,
        불안정한 사람도 마음이 편해지고 더 건설적으로 행동하며 관계가 나아진다는 연구들이 있어요(Simpson & Overall, 2014).
        다만 그건 <Marked>두 사람이 모두 고리를 알아보고 함께 바꾸려 할 때</Marked>의 이야기예요. 한 사람의 노력만으로 상대를 바꿀 수는 없어요.
      </P>

      <Paper className="mt-10">
        <h2 className="font-hand text-[26px] leading-none text-primary">고리를 늦추는 세 가지</h2>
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
        이미 헤어졌다면, 이 고리를 아는 건 다시 붙잡기 위해서보다 다음 관계에서 같은 자리에 서지 않기 위해서예요.
        상대가 연락하지 말라고 했거나 차단했다면 다시 연락하지 않는 게 맞아요.
      </P>

      <AnalyzeCta
        title="우리 사이에도 이 고리가 있었을까요"
        body="카톡 대화를 올리면 누가 다가가고 누가 물러났는지, 그 고리가 몇 번, 어떤 말에서 반복됐는지 실제 말풍선으로 보여 드려요. 두 사람의 불안·회피 신호도 함께요. 대화는 이 기기 안에서 읽고 서버에 저장하지 않아요."
      />
      <References items={REFS} />
    </ArticleShell>
  );
}
