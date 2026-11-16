/**
 * 심리 노트: 재회하고 싶은 건 그 사람일까, 아픔을 멈추고 싶은 걸까.
 * 근거: 거절당한 사랑과 보상·갈망 회로(Fisher 외 2010), 이별 뒤 슬픔이 몇 주에 걸쳐 줄어듦(Sbarra & Emery 2005),
 * 혼자가 될까 두려운 마음과 전 연인에 대한 미련(Spielmann 외 2013), 헤어졌다 다시 만나기를 반복하는 관계(Dailey 외 2009; Vennum 외 2014).
 * 원칙: 재회를 말리지 않는다. 아픔 때문에 돌아가는 재회와 달라져서 다시 시작하는 재회를 구분하게 돕는다.
 */
import type { Metadata } from "next";
import Link from "next/link";
import { AnalyzeCta, ArticleShell, Finding, H2, Marked, P, Paper, References } from "@/components/guide/article";
import { PainOrPersonDoodle } from "@/components/guide/post-doodles";

const TITLE = "재회하고 싶은 건 그 사람일까, 아픔을 멈추고 싶은 걸까";
const DESC = "이별 직후의 그리움은 금단과 닮았어요. 아픔 때문에 돌아가는 재회와, 달라져서 다시 시작하는 재회는 달라요.";

export const metadata: Metadata = {
  alternates: { canonical: "/guide/reunion-or-pain" },
  openGraph: { type: "article", siteName: "이별노트", locale: "ko_KR", title: TITLE, description: DESC, images: [{ url: "/og/guide-reunion-or-pain.png", width: 1200, height: 630 }] },
  title: `${TITLE} — 이별노트`,
  description: "재회하고 싶은 마음이 그 사람을 향한 걸까요, 지금의 아픔을 멈추고 싶은 걸까요. 이별 뒤 뇌의 반응, 외로움과 미련, 반복되는 재회에 대한 연구로 두 마음을 구분하는 법을 정리했어요.",
};

const REFS = [
  "Fisher, H. E., Brown, L. L., Aron, A., Strong, G., & Mashek, D. (2010). Reward, addiction, and emotion regulation systems associated with rejection in love. Journal of Neurophysiology, 104(1), 51–60.",
  "Sbarra, D. A., & Emery, R. E. (2005). The emotional sequelae of nonmarital relationship dissolution: Analysis of change and intraindividual variability over time. Personal Relationships, 12(2), 213–232.",
  "Spielmann, S. S., MacDonald, G., Maxwell, J. A., Joel, S., Peragine, D., Muise, A., & Impett, E. A. (2013). Settling for less out of fear of being single. Journal of Personality and Social Psychology, 105(6), 1049–1073.",
  "Dailey, R. M., Pfiester, A., Jin, B., Beck, G., & Clark, G. (2009). On-again/off-again dating relationships: How are they different from other dating relationships? Personal Relationships, 16(1), 23–47.",
  "Spielmann, S. S., MacDonald, G., Joel, S., & Impett, E. A. (2016). Longing for ex-partners out of fear of being single. Journal of Personality, 84(6), 799–808.",
  "Vennum, A., Lindstrom, R., Monk, J. K., & Adams, R. (2014). \"It's complicated\": The continuity and correlates of cycling in cohabiting and marital relationships. Journal of Social and Personal Relationships, 31(3), 410–430.",
];

const QUESTIONS = [
  ["아픔이 사라진다면, 그래도 그 사람이 보고 싶을까요?", "내일 아침 이 아픔이 거짓말처럼 없어졌다고 상상해 보세요. 그래도 그 사람과 다시 해 보고 싶은 마음이 남는다면, 그건 그 사람을 향한 마음이에요."],
  ["헤어진 이유가 지금은 달라졌나요?", "자꾸 같은 데서 부딪혔다면, 그 부분이 무엇이었고 지금은 무엇이 다른지 한 문장으로 말할 수 있어야 해요. 말할 수 없다면, 돌아가도 같은 자리에서 다시 부딪힐 가능성이 커요."],
  ["누구라도 곁에 있으면 괜찮아질 것 같나요?", "'그 사람'이 아니라 '혼자가 아닌 것'이 필요하다면, 지금 마음은 외로움이 크게 말하고 있는 거예요."],
  ["밤에만 이 마음이 커지나요?", "새벽이나 술 마신 뒤에만 견딜 수 없이 커진다면, 결정은 낮의 나에게 맡겨 주세요."],
];

export default function ReunionOrPainPost() {
  return (
    <ArticleShell slug="reunion-or-pain" kicker="심리 노트 · 재회" title={TITLE}>
      <Paper tilt className="mb-4 mt-6">
        <blockquote className="flex flex-col gap-3 font-serif text-[20px] leading-9 md:text-[22px]">
          <p>너무 아파서 돌아가고 싶은 걸까요,</p>
          <p className="text-secondary-foreground">그 사람이어서 돌아가고 싶은 걸까요.</p>
        </blockquote>
      </Paper>

      <P>
        헤어지고 나면 하루에도 몇 번씩 &ldquo;다시 만나면 이 아픔이 끝날 텐데&rdquo;라는 생각이 들어요.
        그 마음은 자연스러워요. 다만 이 마음 안에는 서로 다른 두 가지가 섞여 있을 수 있어요.
        <Marked>그 사람과 다시 해 보고 싶은 마음</Marked>, 그리고 <Marked>지금의 아픔을 멈추고 싶은 마음</Marked>이에요.
        둘은 겉으로 똑같이 느껴지지만, 어느 쪽에서 출발했느냐에 따라 재회 뒤의 모습이 달라져요.
      </P>

      <PainOrPersonDoodle />

      <H2>이별 직후의 그리움은 금단과 닮았어요</H2>
      <ol className="flex flex-col gap-8">
        <Finding n={1} title="거절당한 사랑은 뇌의 갈망 회로를 움직여요" source="Fisher 외, 2010">
          <p>
            헤어졌는데 아직 사랑하고 있는 사람들에게 떠난 연인의 사진을 보여 주자, 보상과 갈망에 관여하는 뇌 영역이 활발하게 움직였어요.
            중독에서 무언가를 간절히 원할 때 쓰이는 영역과 겹치는 곳이에요.
          </p>
          <p>그래서 이별 직후의 &ldquo;한 번만 보면 괜찮을 것 같아&rdquo;는 의지가 약해서가 아니라, 뇌가 그렇게 반응하는 거예요.</p>
        </Finding>
        <Finding n={2} title="그 아픔은 시간이 지나며 줄어들어요" source="Sbarra & Emery, 2005">
          <p>
            이별한 대학생들의 감정을 매일 기록한 연구에서, 슬픔과 분노는 몇 주에 걸쳐 조금씩 줄어드는 경향을 보였어요.
            물론 하루하루는 오르내리고, 줄어드는 속도도 사람마다 달라요.
          </p>
          <p>중요한 건 이거예요. <Marked>아픔은 재회가 아니어도 줄어들어요.</Marked> 아픔이 줄어든 뒤에도 남는 마음이 진짜 내 마음에 가까워요.</p>
        </Finding>
        <Finding n={3} title="혼자가 될까 두려우면 미련도 커져요" source="Spielmann 외, 2013">
          <p>
            혼자가 되는 게 두려운 사람일수록 나에게 잘 맞지 않는 상대에게도 머무르려 했어요. 후속 연구에서는 이런 사람일수록 전 연인을 더 그리워하는 경향도 보였어요(Spielmann 외, 2016).
          </p>
          <p>그러니 &ldquo;다시 만나고 싶어&rdquo;의 상당 부분이 외로움에서 오고 있을 수도 있어요. 그걸 아는 것만으로도 마음이 조금 정리돼요.</p>
        </Finding>
      </ol>

      <H2>아픔 때문에 돌아간 재회는 같은 자리로 돌아오기 쉬워요</H2>
      <P>
        헤어졌다 다시 만나기를 반복하는 커플은, 한 번도 헤어지지 않은 커플보다 관계를 더 불확실하게 느끼고 만족도도 낮은 편이었어요(Dailey 외, 2009).
        결혼하거나 함께 사는 커플에서도 이런 반복은 낮은 만족도, 관계에 대한 불확실성과 함께 나타났어요(Vennum 외, 2014).
      </P>
      <P>
        이 연구들이 &ldquo;재회하면 안 된다&rdquo;는 뜻은 아니에요. 같은 문제를 그대로 둔 채 아픔만 멈추려고 돌아가면,
        <Marked>그 아픔은 끝난 게 아니라 다음 이별로 미뤄진 것</Marked>이 되기 쉽다는 뜻이에요.
        반대로, 무엇이 문제였는지 알고 그 부분이 달라졌다면 재회는 미루기가 아니라 새로운 시작이 될 수 있어요.
      </P>

      <H2>스스로에게 물어볼 네 가지</H2>
      <P>연구 결과가 아니라, 두 마음을 구분해 보도록 정리한 질문이에요.</P>
      <ul className="flex flex-col gap-5">
        {QUESTIONS.map(([q, a]) => (
          <li key={q} className="flex flex-col gap-1.5">
            <span className="font-hand text-[24px] leading-tight text-primary">{q}</span>
            <p className="text-[17px] leading-8 text-secondary-foreground">{a}</p>
          </li>
        ))}
      </ul>

      <H2>그래도 다시 만나고 싶다면</H2>
      <P>
        질문에 답해 보고도 그 사람이라면, 그 마음은 존중받아야 해요. 그때 필요한 건 서두르는 연락이 아니라 시간을 두고 나를 추스르는 것,
        그리고 우리가 어디서 엇갈렸는지 아는 거예요. 아픔이 조금 가라앉은 뒤의 연락이 훨씬 차분하고, 상대에게도 다르게 닿아요.
        이 시간에 무엇을 하면 좋은지는 <Link href="/guide/no-contact" className="underline underline-offset-4">노컨택 글</Link>에,
        다시 만난 커플이 또 헤어지는 이유는 <Link href="/guide/getting-back-together-again" className="underline underline-offset-4">이 글</Link>에 정리해 두었어요.
      </P>
      <P>
        다만 상대가 연락하지 말라고 했거나 차단했다면, 그 뜻을 존중하는 게 먼저예요. 그때 다시 이어질지는 그 사람이 정할 일이에요.
      </P>
      <p className="font-hand text-[26px] leading-9 text-primary">아픔이 가라앉은 뒤에도 남는 마음이, 진짜 내 마음이에요.</p>

      <AnalyzeCta
        title="우리는 어디서 엇갈렸을까요"
        body="카톡 대화를 올리면 두 사람이 자꾸 부딪힌 고리와 각자의 애착 성향을 실제 말풍선으로 보여 드려요. 다시 만난다면 무엇이 달라져야 하는지 보는 데서 시작해 보세요. 대화는 이 기기 안에서 읽고 서버에 저장하지 않아요."
      />
      <References items={REFS} />
    </ArticleShell>
  );
}
