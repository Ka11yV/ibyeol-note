/**
 * 심리 노트: 설렘이 사라지면 사랑이 식은 걸까.
 * 근거: 열정적 사랑과 동반자적 사랑(Hatfield & Walster 1978), 사랑의 세 요소(Sternberg 1986),
 * 집착 없는 강한 사랑은 오래된 관계에서도 만족과 이어짐(Acevedo & Aron 2009), 오래 결혼한 사람의 강한 사랑과 뇌 반응(Acevedo 외 2012).
 * 권태 자체는 boredom-or-end 글에서 다루므로 여기서는 '설렘 뒤에 남는 사랑'에 집중한다.
 */
import type { Metadata } from "next";
import Link from "next/link";
import { AnalyzeCta, ArticleShell, Finding, H2, Marked, P, Paper, References } from "@/components/guide/article";
import { ButterfliesDoodle } from "@/components/guide/post-doodles";

const TITLE = "설렘이 사라지면 사랑이 식은 걸까";
const DESC = "설렘은 줄어드는 게 정상이에요. 그 뒤에 남는 사랑과, 오래된 커플에게도 남아 있는 강한 사랑에 대한 연구.";

export const metadata: Metadata = {
  alternates: { canonical: "/guide/after-butterflies" },
  openGraph: { type: "article", siteName: "이별노트", locale: "ko_KR", title: TITLE, description: DESC, images: [{ url: "/og/guide-after-butterflies.png", width: 1200, height: 630 }] },
  title: `${TITLE} — 이별노트`,
  description: "더 이상 설레지 않는다면 사랑이 끝난 걸까요. 열정적 사랑과 동반자적 사랑, 오래된 커플에게도 남아 있는 강한 사랑에 대한 연구로 설렘 뒤의 사랑을 정리했어요.",
};

const REFS = [
  "Hatfield, E., & Walster, G. W. (1978). A new look at love. Addison-Wesley.",
  "Sternberg, R. J. (1986). A triangular theory of love. Psychological Review, 93(2), 119–135.",
  "Acevedo, B. P., & Aron, A. (2009). Does a long-term relationship kill romantic love? Review of General Psychology, 13(1), 59–65.",
  "Acevedo, B. P., Aron, A., Fisher, H. E., & Brown, L. L. (2012). Neural correlates of long-term intense romantic love. Social Cognitive and Affective Neuroscience, 7(2), 145–159.",
];

export default function AfterButterfliesPost() {
  return (
    <ArticleShell slug="after-butterflies" kicker="심리 노트 · 관계" title={TITLE}>
      <Paper tilt className="mb-4 mt-6">
        <blockquote className="flex flex-col gap-3 font-serif text-[20px] leading-9 md:text-[22px]">
          <p>예전처럼 두근거리지 않아서, 사랑이 끝난 줄 알았어요.</p>
          <p className="text-secondary-foreground">헤어지고 나서야, 그 편안함도 사랑이었다는 걸 알았어요.</p>
        </blockquote>
      </Paper>

      <P>
        처음엔 메시지 하나에도 심장이 뛰었는데, 언젠가부터 그 사람이 익숙해졌어요. 그러다 문득 &ldquo;나 이 사람 아직 사랑하는 걸까?&rdquo; 하는 생각이 들어요.
        많은 이별이 이 질문에서 시작돼요. 그런데 연구는 <Marked>설렘이 줄어드는 것과 사랑이 끝나는 것은 다르다</Marked>고 말해요.
      </P>

      <H2>사랑에는 두 가지 얼굴이 있어요</H2>
      <ol className="flex flex-col gap-8">
        <Finding n={1} title="열정적 사랑과 동반자적 사랑" source="Hatfield & Walster, 1978">
          <p>
            심리학자 일레인 햇필드는 사랑을 두 가지로 나눴어요. 상대를 강렬하게 원하고 온 생각이 그 사람으로 가득 찬 <Marked>열정적 사랑</Marked>,
            그리고 깊은 신뢰와 편안함, 함께한 시간에서 오는 <Marked>동반자적 사랑</Marked>이에요.
          </p>
          <p>연애 초반의 설렘은 주로 열정적 사랑이에요. 이건 시간이 지나며 잦아드는 게 자연스러워요. 그 자리를 동반자적 사랑이 채워 가요.</p>
        </Finding>
        <Finding n={2} title="가장 온전한 사랑은 세 가지가 함께해요" source="Sternberg, 1986">
          <p>
            로버트 스턴버그는 사랑을 친밀감, 열정, 헌신의 세 요소로 설명했어요. 열정만 있는 사랑은 뜨겁지만 짧고,
            세 가지가 함께할 때 가장 온전한 사랑이 된다고 봤어요.
          </p>
        </Finding>
      </ol>

      <ButterfliesDoodle />

      <H2>오래된 커플에게도 강한 사랑은 남아 있어요</H2>
      <ol className="flex flex-col gap-8">
        <Finding n={3} title="집착 없는 강한 사랑은 오래된 관계에서도 만족과 이어졌어요" source="Acevedo & Aron, 2009">
          <p>
            여러 연구를 모아 분석해 보니, 오래된 관계에서도 강한 사랑을 느끼는 사람들이 있었어요. 그리고 그 사랑은 관계 만족과 이어져 있었어요.
          </p>
          <p>
            차이는 <Marked>집착</Marked>이었어요. 불안하게 매달리는 집착은 연애 초반에는 만족과 함께 가기도 했지만, 오래된 관계에서는 오히려 만족을 낮췄어요.
            오래 남는 건 초조한 두근거림이 아니라, 편안하면서도 여전히 그 사람에게 마음이 가는 사랑이에요.
          </p>
        </Finding>
        <Finding n={4} title="오래 결혼한 사람의 뇌도 사랑에 반응했어요" source="Acevedo 외, 2012">
          <p>
            결혼한 지 오래됐는데도 배우자를 여전히 강하게 사랑한다고 답한 사람들에게 배우자 사진을 보여 주자,
            막 사랑에 빠진 사람들에게서 보이는 보상 관련 뇌 영역이 비슷하게 움직였어요. 여기에 애착, 유대와 관련된 영역도 함께 움직였어요.
          </p>
        </Finding>
      </ol>

      <H2>설렘이 걷힌 뒤에 남는 것</H2>
      <P>
        그러니 설렘이 줄었다는 건, 사랑이 끝났다는 신호라기보다 사랑이 다음 모습으로 넘어가는 시점일 수 있어요.
        <Marked>사랑은 초반의 설렘을 걷어내고도 그 사람과 함께하고 싶은 마음</Marked>이에요. 설렘이 걷힌 자리에서 그 사람이 여전히 보고 싶은지, 함께 늙어 가는 모습이 그려지는지가 더 정확한 질문이에요.
      </P>
      <P>
        물론 설렘이 줄어든 뒤 관계가 지루해지고 멀어지는 경우도 있어요. 그건 권태예요. 권태와 끝을 구분하는 신호, 그리고 권태를 넘는 방법은
        <Link href="/guide/boredom-or-end" className="underline underline-offset-4"> 권태기 글</Link>에 정리해 두었어요.
      </P>

      <H2>설렘이 줄어 헤어졌다면</H2>
      <P>
        헤어지고 나면 그 사람이 다시 설레게 느껴지기도 해요. 잃은 것은 더 크게 보이니까요. 그래서 다시 만나고 싶다면 이렇게 물어보세요.
        &ldquo;내가 그리운 건 그 사람일까, 처음의 설렘일까?&rdquo; 설렘이 그립다면 재회 뒤에도 같은 자리에 다시 서게 될 수 있어요.
        그 사람과의 편안함이 그립다면, 그건 다시 시작해 볼 만한 마음이에요.
      </P>
      <p className="font-hand text-[26px] leading-9 text-primary">설렘이 걷힌 뒤에도 보고 싶은 사람, 그게 사랑이에요.</p>

      <AnalyzeCta
        title="우리 대화는 언제부터 달라졌을까요"
        body="카톡 대화를 올리면 두 사람의 대화 흐름이 언제부터 어떻게 달라졌는지, 다정함이 줄어든 건지 갈등이 쌓인 건지 실제 말풍선으로 보여 드려요. 대화는 이 기기 안에서 읽고 서버에 저장하지 않아요."
      />
      <References items={REFS} />
    </ArticleShell>
  );
}
