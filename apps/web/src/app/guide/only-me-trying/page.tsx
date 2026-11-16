/**
 * 심리 노트: 왜 나만 노력하는 것 같을까.
 * 근거: 부부가 각자 자기 몫을 더 크게 기억함(Ross & Sicoly 1979), 상대가 알아채지 못한 지지가 오히려 도움이 됨(Bolger, Zuckerman & Kessler 2000),
 * 일상의 고마움이 관계를 북돋움(Algoe, Gable & Maisel 2010), 고마움과 관계 유지(Gordon 외 2012).
 * 원칙: '네가 착각한 것'으로 몰지 않는다. 정말로 한쪽만 애쓰는 관계도 있다는 점을 함께 쓴다.
 */
import type { Metadata } from "next";
import Link from "next/link";
import { AnalyzeCta, ArticleShell, Finding, H2, Marked, P, Paper, References } from "@/components/guide/article";
import { OnlyMeDoodle } from "@/components/guide/post-doodles";

const TITLE = "왜 나만 노력하는 것 같을까";
const DESC = "커플 두 사람이 각자 생각하는 자기 몫을 더하면 100%가 넘어요. 내 노력은 다 보이고 상대의 노력은 잘 안 보이는 이유.";

export const metadata: Metadata = {
  alternates: { canonical: "/guide/only-me-trying" },
  openGraph: { type: "article", siteName: "이별노트", locale: "ko_KR", title: TITLE, description: DESC, images: [{ url: "/og/guide-only-me-trying.png", width: 1200, height: 630 }] },
  title: `${TITLE} — 이별노트`,
  description: "연애에서 나만 노력하는 것 같아 지친다면. 사람이 자기 몫을 더 크게 기억하는 이유, 보이지 않는 노력, 그리고 정말로 한쪽만 애쓰는 관계를 구분하는 법을 연구로 정리했어요.",
};

const REFS = [
  "Ross, M., & Sicoly, F. (1979). Egocentric biases in availability and attribution. Journal of Personality and Social Psychology, 37(3), 322–336.",
  "Bolger, N., Zuckerman, A., & Kessler, R. C. (2000). Invisible support and adjustment to stress. Journal of Personality and Social Psychology, 79(6), 953–961.",
  "Algoe, S. B., Gable, S. L., & Maisel, N. C. (2010). It's the little things: Everyday gratitude as a booster shot for romantic relationships. Personal Relationships, 17(2), 217–233.",
  "Gordon, A. M., Impett, E. A., Kogan, A., Oveis, C., & Keltner, D. (2012). To have and to hold: Gratitude promotes relationship maintenance in intimate bonds. Journal of Personality and Social Psychology, 103(2), 257–274.",
];

const REAL = [
  "서운하다고 말해도 매번 \"예민하다\"로 끝나요",
  "약속을 바꾸거나 잊는 일이 계속 한쪽에서만 일어나요",
  "내가 멈추면 대화도, 만남도 같이 멈춰요",
  "부탁을 해도 달라지는 게 없고, 그 이야기를 꺼내는 것조차 피해요",
];

export default function OnlyMeTryingPost() {
  return (
    <ArticleShell slug="only-me-trying" kicker="심리 노트 · 관계" title={TITLE}>
      <Paper tilt className="mb-4 mt-6">
        <blockquote className="flex flex-col gap-3 font-serif text-[20px] leading-9 md:text-[22px]">
          <p>나는 이만큼 애썼는데,</p>
          <p className="text-secondary-foreground">그 사람은 왜 아무것도 안 하는 것 같았을까요.</p>
        </blockquote>
      </Paper>

      <P>
        연락도 내가 먼저, 약속도 내가 먼저, 화해도 내가 먼저. 연애가 기울어진 것 같다는 느낌은 사람을 정말 지치게 해요.
        그런데 흥미로운 건, <Marked>상대도 똑같이 느끼고 있을 때가 많다</Marked>는 거예요.
      </P>

      <H2>둘이 생각한 몫을 더하면 100%가 넘어요</H2>
      <ol className="flex flex-col gap-8">
        <Finding n={1} title="부부는 각자 자기 몫을 더 크게 기억했어요" source="Ross & Sicoly, 1979">
          <p>
            심리학자들이 부부에게 따로따로, 집안일이나 다툼 같은 여러 일에서 자기가 맡은 몫이 얼마나 되는지 물었어요.
            두 사람의 답을 더해 보니 37쌍 중 27쌍에서 합이 100%를 넘었어요. 차이는 크지 않았지만, 자기 몫을 조금씩 더 크게 기억하는 경향이 있었던 거예요.
          </p>
          <p>
            이유는 단순해요. <Marked>내 노력은 하나하나 다 보이고 기억나지만, 상대의 노력은 내가 본 부분만 기억나기 때문</Marked>이에요.
            나쁜 일, 예를 들어 다툼을 만든 쪽에서도 자기 몫을 더 크게 기억하는 경향이 있었어요. 거짓말을 하는 게 아니라, 기억이 원래 그렇게 생겼어요.
          </p>
        </Finding>
        <Finding n={2} title="가장 도움이 된 지지는 알아채지 못한 지지였어요" source="Bolger, Zuckerman & Kessler, 2000">
          <p>
            변호사 시험을 앞둔 사람과 함께 사는 배우자·연인을 한 달 동안 매일 기록한 연구에서, 배우자는 도와줬다고 했지만 본인은 도움받았다고 느끼지 못한 날,
            다음 날 우울한 기분이 가장 많이 줄었어요. 티 나지 않게 챙겨 준 것이 가장 부담 없이 힘이 된 거예요.
          </p>
          <p>그 사람의 노력 중 일부는, 애초에 내가 알아채지 못하게 이루어졌을 수도 있어요.</p>
        </Finding>
        <Finding n={3} title="고마움은 서로를 다시 움직이게 해요" source="Algoe 외, 2010; Gordon 외, 2012">
          <p>
            연인이 해 준 일에 고마움을 느낀 날에는 다음 날 관계에 대한 만족과 친밀감이 함께 올라가는 경향이 있었어요.
            상대에게 고마움을 더 많이 느끼고 표현한 사람은 관계를 지키려는 행동도 더 많이 했어요.
            &ldquo;알아봐 주는 것&rdquo; 자체가 노력이 계속되게 하는 연료인 셈이에요.
          </p>
        </Finding>
      </ol>

      <OnlyMeDoodle />

      <H2>내 방식으로만 애썼던 건 아닐까</H2>
      <P>
        또 하나 생각해 볼 것이 있어요. 나는 정말 많이 애썼지만, <Marked>그 애씀이 상대가 원하는 방향이었는지</Marked>요.
        상대가 혼자 있는 시간이 필요할 때 더 자주 연락하는 것, 위로가 필요할 때 해결책을 주는 것도 노력이에요.
        다만 상대에게는 노력으로 닿지 않았을 수 있어요. 그러면 나는 &ldquo;나만 애쓴다&rdquo;고 느끼고, 상대는 &ldquo;나를 몰라준다&rdquo;고 느껴요.
        이 이야기는 <Link href="/guide/love-languages" className="underline underline-offset-4">사랑의 언어 글</Link>에 더 자세히 적었어요.
      </P>

      <H2>정말로 한쪽만 애쓰는 관계도 있어요</H2>
      <P>기억의 착각만으로 설명되지 않는 경우도 분명히 있어요. 이런 일이 오래 반복됐다면, 그건 느낌이 아니라 실제로 기울어진 관계일 수 있어요.</P>
      <ul className="flex list-disc flex-col gap-2 pl-5 text-[17px] leading-8 text-secondary-foreground">
        {REAL.map((r) => <li key={r}>{r}</li>)}
      </ul>
      <P>이런 관계에서 혼자 노력을 더 늘리는 건 답이 되기 어려워요. 두 사람이 함께 바꾸려 할 때 비로소 관계가 움직여요.</P>

      <H2>다시 만난다면</H2>
      <P>
        서로 &ldquo;내가 더 했어&rdquo;를 다투는 대신, 서로가 몰랐던 노력을 꺼내 보는 대화가 도움이 돼요.
        &ldquo;그때 네가 이렇게 해 준 거, 사실 나 그때는 몰랐어. 고마웠어.&rdquo; 이 한마디가 기울어진 저울을 다시 맞추는 시작이 되기도 해요.
      </P>
      <p className="font-hand text-[26px] leading-9 text-primary">내 노력이 다 보이는 만큼, 그 사람의 노력은 잘 안 보여요.</p>

      <AnalyzeCta
        title="정말 나만 애썼던 걸까요"
        body="카톡 대화를 올리면 누가 먼저 연락하고, 누가 먼저 화해를 청했는지, 서로의 말에 어떻게 반응했는지 실제 대화로 보여 드려요. 느낌이 아니라 대화로 확인해 보세요. 대화는 이 기기 안에서 읽고 서버에 저장하지 않아요."
      />
      <References items={REFS} />
    </ArticleShell>
  );
}
