/**
 * 심리 노트: 사랑은 운명일까, 노력일까.
 * 근거: 관계에 대한 암묵적 믿음 — 운명 믿음과 성장 믿음(Knee 1998), 성장 믿음이 갈등과 헌신의 연결을 약하게 함(Knee 외 2004),
 * 소울메이트 이론과 노력 이론(Franiuk 외 2002), 두 믿음의 정리(Knee 외 2003).
 * 원칙: 성장 믿음을 '참고 견뎌라'로 쓰지 않는다. 폭력·위협이 있는 관계는 예외로 분명히 적는다.
 */
import type { Metadata } from "next";
import Link from "next/link";
import { AnalyzeCta, ArticleShell, Finding, H2, Marked, P, Paper, References } from "@/components/guide/article";
import { DestinyGrowthDoodle } from "@/components/guide/post-doodles";

const TITLE = "사랑은 운명일까, 노력일까";
const DESC = "\"맞는 사람이면 쉬워야 해\"라는 믿음이 갈등 앞에서 관계를 어떻게 바꾸는지. 사랑에 대한 두 가지 믿음 연구.";

export const metadata: Metadata = {
  alternates: { canonical: "/guide/destiny-or-growth" },
  openGraph: { type: "article", siteName: "이별노트", locale: "ko_KR", title: TITLE, description: DESC, images: [{ url: "/og/guide-destiny-or-growth.png", width: 1200, height: 630 }] },
  title: `${TITLE}: 운명 믿음과 성장 믿음 — 이별노트`,
  description: "운명의 상대라면 싸울 일도 없어야 할까요. 사랑을 운명으로 보는 믿음과 함께 키워 가는 것으로 보는 믿음이 갈등과 이별에 어떤 차이를 만드는지 연구로 정리했어요.",
};

const REFS = [
  "Knee, C. R. (1998). Implicit theories of relationships: Assessment and prediction of romantic relationship initiation, coping, and longevity. Journal of Personality and Social Psychology, 74(2), 360–370.",
  "Knee, C. R., Patrick, H., & Lonsbary, C. (2003). Implicit theories of relationships: Orientations toward evaluation and cultivation. Personality and Social Psychology Review, 7(1), 41–55.",
  "Knee, C. R., Patrick, H., Vietor, N. A., & Neighbors, C. (2004). Implicit theories of relationships: Moderators of the link between conflict and commitment. Personality and Social Psychology Bulletin, 30(5), 617–628.",
  "Franiuk, R., Cohen, D., & Pomerantz, E. M. (2002). Implicit theories of relationships: Implications for relationship satisfaction and longevity. Personal Relationships, 9(4), 345–367.",
];

const SHIFTS = [
  ["\"우린 너무 달라\"", "\"우린 이 부분이 달라. 그럼 어떻게 맞춰 갈까\""],
  ["\"맞는 사람이면 이렇게 힘들지 않을 텐데\"", "\"힘든 지점이 보였으니, 이제 다룰 수 있겠다\""],
  ["\"싸우는 걸 보니 인연이 아닌가 봐\"", "\"우리가 싸우는 방식이 문제였을지도 몰라\""],
];

export default function DestinyOrGrowthPost() {
  return (
    <ArticleShell slug="destiny-or-growth" kicker="심리 노트 · 나를 돌아보기" title={TITLE}>
      <Paper tilt className="mb-4 mt-6">
        <blockquote className="flex flex-col gap-3 font-serif text-[20px] leading-9 md:text-[22px]">
          <p>운명이라면 애쓰지 않아도 맞을 거라고 생각했어요.</p>
          <p className="text-secondary-foreground">그래서 처음 부딪혔을 때, 우리가 틀린 줄 알았어요.</p>
        </blockquote>
      </Paper>

      <P>
        헤어지고 나서 &ldquo;우린 결국 안 맞는 사람이었나 봐&rdquo;라고 정리하는 사람이 많아요.
        그런데 심리학에서는 이 말 뒤에 숨은 <Marked>사랑에 대한 믿음</Marked>에 주목해요.
        사랑을 어떤 것으로 믿느냐가, 갈등이 생겼을 때 우리가 하는 행동을 바꾸기 때문이에요.
      </P>

      <H2>사랑에 대한 두 가지 믿음</H2>
      <P>
        심리학자 레이먼드 니는 사람들이 관계에 대해 품는 믿음을 두 가지로 나눴어요(Knee, 1998).
      </P>
      <ul className="flex flex-col gap-4">
        <li className="flex flex-col gap-1">
          <span className="font-hand text-[24px] leading-none text-primary">운명 믿음</span>
          <p className="text-[17px] leading-8 text-secondary-foreground">맞는 사람인지 아닌지는 처음부터 정해져 있다. 잘 맞는 사람이라면 큰 노력 없이도 잘 지낼 수 있다.</p>
        </li>
        <li className="flex flex-col gap-1">
          <span className="font-hand text-[24px] leading-none text-primary">성장 믿음</span>
          <p className="text-[17px] leading-8 text-secondary-foreground">관계는 어려움을 함께 넘으며 자란다. 처음부터 꼭 맞지 않아도 서로 맞춰 갈 수 있다.</p>
        </li>
      </ul>
      <P>두 믿음은 하나만 있는 게 아니라 정도의 차이예요. 누구나 둘을 조금씩 갖고 있어요.</P>

      <DestinyGrowthDoodle />

      <H2>갈등 앞에서 갈라지는 길</H2>
      <ol className="flex flex-col gap-8">
        <Finding n={1} title="운명 믿음이 강하면, 처음의 느낌이 관계의 수명을 좌우했어요" source="Knee, 1998">
          <p>
            운명 믿음이 강한 사람에게서는 초반의 만족도가 관계가 얼마나 오래가는지와 더 강하게 이어졌어요.
            처음에 잘 맞는다고 느끼면 오래가고, 삐걱거리면 일찍 끝나는 식이에요.
            &ldquo;맞는 사람인지&rdquo;를 확인하는 데 마음이 쏠려 있어서, 어긋남을 &lsquo;안 맞는다는 증거&rsquo;로 읽기 쉬운 거예요.
          </p>
        </Finding>
        <Finding n={2} title="성장 믿음이 강하면, 문제를 마주하고 다뤘어요" source="Knee, 1998; Knee 외, 2003">
          <p>
            성장 믿음이 강한 사람은 관계에 힘든 일이 생겼을 때 피하기보다 문제를 직접 다루고 관계를 지키는 쪽으로 대처하는 경향이 있었어요.
            갈등을 &lsquo;우리가 더 알아 가야 할 부분&rsquo;으로 보기 때문이에요.
          </p>
        </Finding>
        <Finding n={3} title="같은 갈등도 덜 흔들렸어요" source="Knee 외, 2004">
          <p>
            보통은 갈등이 많을수록 관계에 대한 헌신이 약해져요. 그런데 성장 믿음이 강한 사람에게서는 이 연결이 더 약했어요.
            싸워도 &ldquo;그래서 이 관계는 끝&rdquo;으로 곧장 이어지지 않은 거예요.
          </p>
        </Finding>
        <Finding n={4} title="소울메이트를 믿을수록, 만족이 '잘 맞는다는 느낌'에 달려 있었어요" source="Franiuk 외, 2002">
          <p>
            &lsquo;세상에 나의 단 한 사람이 있다&rsquo;고 믿는 사람은, 지금 상대가 그 사람처럼 느껴질 때는 만족이 높았지만
            그렇게 느껴지지 않을 때는 만족이 크게 떨어졌어요. 노력으로 맞춰 간다고 믿는 사람은 이 차이가 작았어요.
          </p>
        </Finding>
      </ol>

      <H2>사랑은 배워 가는 것이기도 해요</H2>
      <P>
        운명 같은 끌림은 분명히 있어요. 다만 끌림이 관계를 시작하게 한다면, 관계를 이어 가게 하는 건 <Marked>서로를 배우는 과정</Marked>이에요.
        상대가 서운함을 어떻게 표현하는지, 어떤 말에 위로받는지, 싸운 뒤 어떤 시간이 필요한지는 처음부터 알 수 없어요. 함께 지내며 배우는 거예요.
      </P>
      <P>헤어진 뒤 돌아볼 때도 말을 이렇게 바꿔 보면, 같은 기억이 다르게 보여요.</P>
      <ul className="flex flex-col gap-4">
        {SHIFTS.map(([from, to]) => (
          <li key={from} className="flex flex-col gap-1">
            <span className="text-[16px] leading-7 text-muted-foreground line-through decoration-muted-foreground/50">{from}</span>
            <span className="font-hand text-[24px] leading-tight text-primary">{to}</span>
          </li>
        ))}
      </ul>

      <H2>노력으로 바꿀 수 없는 것도 있어요</H2>
      <P>
        성장 믿음은 &ldquo;무엇이든 참고 견디라&rdquo;는 말이 아니에요. 폭력, 위협, 통제, 반복되는 경멸은 노력해서 맞춰 갈 문제가 아니라 멈춰야 할 문제예요.
        그리고 노력은 두 사람이 함께할 때 의미가 있어요. 한 사람만 애쓰는 관계라면 <Link href="/guide/only-me-trying" className="underline underline-offset-4">이 글</Link>을 함께 읽어 보세요.
      </P>
      <P>
        다시 만나기를 바란다면, &ldquo;우린 안 맞았어&rdquo; 대신 &ldquo;우린 어디서 엇갈렸을까&rdquo;를 묻는 데서 시작해 보세요.
        그 답을 알면 같은 자리에서 또 부딪히지 않을 수 있어요.
      </P>
      <p className="font-hand text-[26px] leading-9 text-primary">맞는 사람을 찾는 것만큼, 맞춰 가는 법을 아는 것도 사랑이에요.</p>

      <AnalyzeCta
        title="우리는 어디서 엇갈렸을까요"
        body="'안 맞아서'라고만 정리하기엔 아쉽다면, 카톡 대화로 두 사람이 자꾸 부딪힌 지점을 확인해 보세요. 반복된 고리와 각자의 애착 성향을 실제 말풍선으로 보여 드려요. 대화는 이 기기 안에서 읽고 서버에 저장하지 않아요."
      />
      <References items={REFS} />
    </ArticleShell>
  );
}
