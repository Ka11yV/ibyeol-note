/**
 * 심리 노트: 사랑의 언어가 달라서 헤어진 걸까.
 * 근거: 다섯 가지 사랑의 언어(Chapman 1992, 대중서), 그 가정들에 대한 연구 검토(Impett, Park & Muise 2024),
 * 친밀감의 핵심인 '반응성'(Reis & Shaver 1988; Reis, Clark & Holmes 2004), 연결을 바라는 신호에 다가가기(Driver & Gottman 2004).
 * 원칙: 사랑의 언어를 깎아내리지 않되, 연구로 확인되지 않은 부분은 분명히 적는다.
 */
import type { Metadata } from "next";
import { AnalyzeCta, ArticleShell, Finding, H2, Marked, P, Paper, References } from "@/components/guide/article";
import { LoveLanguageDoodle } from "@/components/guide/post-doodles";

const TITLE = "사랑의 언어가 달라서 헤어진 걸까";
const DESC = "다섯 가지 사랑의 언어, 연구로 보면 어디까지 맞을까요. 정말 중요한 건 내 방식이 아니라 상대에게 닿는 방식이에요.";

export const metadata: Metadata = {
  alternates: { canonical: "/guide/love-languages" },
  openGraph: { type: "article", siteName: "이별노트", locale: "ko_KR", title: TITLE, description: DESC, images: [{ url: "/og/guide-love-languages.png", width: 1200, height: 630 }] },
  title: `${TITLE}: 5가지 사랑의 언어, 연구로 보면 — 이별노트`,
  description: "인정하는 말, 함께하는 시간, 선물, 봉사, 스킨십. 다섯 가지 사랑의 언어가 연구로는 어디까지 맞는지, 그리고 서로 다른 방식으로 사랑한 두 사람에게 정말 필요한 것을 정리했어요.",
};

const REFS = [
  "Chapman, G. (1992). The five love languages: How to express heartfelt commitment to your mate. Northfield Publishing.",
  "Impett, E. A., Park, H. G., & Muise, A. (2024). Popular psychology through a scientific lens: Evaluating love languages from a relationship science perspective. Current Directions in Psychological Science, 33(2), 87–92.",
  "Reis, H. T., & Shaver, P. (1988). Intimacy as an interpersonal process. In S. Duck (Ed.), Handbook of personal relationships (pp. 367–389). Wiley.",
  "Reis, H. T., Clark, M. S., & Holmes, J. G. (2004). Perceived partner responsiveness as an organizing construct in the study of intimacy and closeness. In D. J. Mashek & A. Aron (Eds.), Handbook of closeness and intimacy (pp. 201–225). Erlbaum.",
  "Driver, J. L., & Gottman, J. M. (2004). Daily marital interactions and positive affect during marital conflict among newlywed couples. Family Process, 43(3), 301–314.",
];

const LANGS = ["인정하는 말", "함께하는 시간", "선물", "봉사(챙겨 주는 행동)", "스킨십"];

const ASK = [
  "요즘 내가 해 준 것 중에 뭐가 제일 좋았어?",
  "힘들 때 내가 어떻게 해 주면 제일 위로가 돼?",
  "내가 한 것 중에, 마음은 알겠는데 좀 부담스러웠던 거 있어?",
];

export default function LoveLanguagesPost() {
  return (
    <ArticleShell slug="love-languages" kicker="심리 노트 · 관계" title={TITLE}>
      <Paper tilt className="mb-4 mt-6">
        <blockquote className="flex flex-col gap-3 font-serif text-[20px] leading-9 md:text-[22px]">
          <p>나는 내가 아는 가장 좋은 방식으로 사랑했어요.</p>
          <p className="text-secondary-foreground">그런데 그게 그 사람이 기다리던 방식은 아니었나 봐요.</p>
        </blockquote>
      </Paper>

      <P>
        &ldquo;나는 이렇게까지 했는데 왜 몰라줘?&rdquo; 헤어진 뒤 가장 많이 남는 마음 중 하나예요.
        이럴 때 자주 등장하는 말이 <Marked>사랑의 언어</Marked>예요. 사람마다 사랑을 주고받는 방식이 다르다는 이야기죠.
      </P>

      <H2>다섯 가지 사랑의 언어</H2>
      <P>상담가 게리 채프먼이 1992년 책에서 소개한 개념이에요. 사람마다 사랑을 가장 크게 느끼는 방식이 다섯 가지 중 하나라고 했어요.</P>
      <ul className="flex flex-wrap gap-2">
        {LANGS.map((l) => <li key={l} className="rounded-full bg-card px-4 py-1.5 text-[15px] ring-1 ring-border">{l}</li>)}
      </ul>
      <P>
        &ldquo;나는 선물로 표현하는데 그 사람은 말을 원했구나&rdquo;처럼 서운함을 설명해 주는 힘이 있어서 많은 사람이 공감해요.
        그런데 이 개념은 연구에서 출발한 게 아니라 상담 경험에서 나온 대중서의 아이디어예요.
      </P>

      <LoveLanguageDoodle />

      <H2>연구로 보면</H2>
      <ol className="flex flex-col gap-8">
        <Finding n={1} title="한 가지 '주 언어'가 있다는 근거는 약해요" source="Impett, Park & Muise, 2024">
          <p>
            관계 연구자들이 사랑의 언어에 대한 연구들을 검토해 보니, 사람들은 대부분 다섯 가지를 모두 꽤 중요하게 여겼어요.
            한 가지 언어만 뚜렷하게 원하는 사람은 생각보다 드물었어요.
          </p>
        </Finding>
        <Finding n={2} title="언어를 맞추면 행복해진다는 결과도 엇갈려요" source="Impett, Park & Muise, 2024">
          <p>
            두 사람의 언어가 같거나, 상대가 원하는 언어로 표현해 주면 만족이 높아진다는 주장은 연구마다 결과가 달랐어요.
            연구자들은 사랑의 언어를 &lsquo;하나의 언어&rsquo;보다 <Marked>여러 영양소를 고루 먹는 식단</Marked>처럼 보자고 제안했어요.
          </p>
        </Finding>
        <Finding n={3} title="더 중요한 건 '나를 알아주는 반응'이에요" source="Reis & Shaver, 1988; Reis 외, 2004">
          <p>
            친밀감 연구에서 꾸준히 확인되는 핵심은 <Marked>반응성</Marked>이에요. 상대가 나를 이해하고, 인정하고, 아껴 준다고 느끼는 것이요.
            선물이든 말이든, 그 행동이 &ldquo;너를 보고 있어&rdquo;로 느껴질 때 사랑으로 닿아요.
          </p>
        </Finding>
        <Finding n={4} title="작은 신호에 다가가는 게 쌓여요" source="Driver & Gottman, 2004">
          <p>
            커플은 하루에도 여러 번 &ldquo;이것 좀 봐&rdquo;, &ldquo;오늘 힘들었어&rdquo; 같은 연결을 바라는 신호를 보내요.
            이런 신호에 관심을 두고 다가가는 일이 잦은 커플일수록, 갈등 중에도 다정함을 잃지 않는 모습을 보였어요.
          </p>
        </Finding>
      </ol>

      <H2>내 방식이 정답이라고 믿었다면</H2>
      <P>
        사랑의 언어가 정확히 맞든 아니든, 이 개념이 주는 진짜 교훈은 하나예요.
        <Marked>내가 주고 싶은 사랑과 상대가 받고 싶은 사랑은 다를 수 있다</Marked>는 것.
        내가 생각한 가장 좋은 방식만 고집하면, 아무리 애써도 상대에게는 닿지 않을 수 있어요. 그러면 나는 &ldquo;나만 애쓴다&rdquo;고 느끼고, 상대는 &ldquo;나를 모른다&rdquo;고 느껴요.
      </P>
      <P>상대의 방식을 알아내는 가장 확실한 방법은 추측이 아니라 묻는 거예요. 예를 들면 이런 질문이요.</P>
      <ul className="flex flex-col gap-3">
        {ASK.map((q) => <li key={q} className="font-hand text-[24px] leading-tight text-primary">&ldquo;{q}&rdquo;</li>)}
      </ul>

      <H2>헤어진 뒤라면</H2>
      <P>
        &ldquo;사랑의 언어가 달라서 헤어졌다&rdquo;고 정리하기 전에, 그 사람이 서운하다고 했던 순간을 떠올려 보세요.
        그때 그 사람이 바란 건 무엇이었을까요. 다시 만나게 된다면, 그 답을 아는 것만으로도 예전과는 다른 사람이 될 수 있어요.
      </P>
      <p className="font-hand text-[26px] leading-9 text-primary">사랑은 주는 것만큼, 닿는 방식을 배우는 거예요.</p>

      <AnalyzeCta
        title="그 사람이 보낸 신호, 놓친 게 있었을까요"
        body="카톡 대화를 올리면 연결을 바라는 말에 두 사람이 어떻게 반응했는지, 서운함이 어디서 쌓였는지 실제 말풍선으로 보여 드려요. 대화는 이 기기 안에서 읽고 서버에 저장하지 않아요."
      />
      <References items={REFS} />
    </ArticleShell>
  );
}
