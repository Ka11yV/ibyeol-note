/**
 * 심리 노트: "노력할게"라는 말, 왜 매번 그대로일까.
 * 근거: 의도와 행동 사이의 간격(Sheeran 2002; Webb & Sheeran 2006), '언제·어디서·어떻게' 계획(Gollwitzer 1999; Gollwitzer & Sheeran 2006),
 * 스스로 원한 방향으로의 성격 변화(Hudson & Fraley 2015), 친밀감의 핵심인 반응성(Reis 외 2004).
 * 원칙: 상대를 '거짓말쟁이'로 몰지 않는다. 내가 한 "노력할게"에도 똑같이 적용되게 쓴다.
 */
import type { Metadata } from "next";
import Link from "next/link";
import { AnalyzeCta, ArticleShell, Finding, H2, Marked, P, Paper, References } from "@/components/guide/article";
import { IntentionGapDoodle } from "@/components/guide/post-doodles";

const TITLE = "\"노력할게\"라는 말, 왜 매번 그대로일까";
const DESC = "마음먹은 것과 행동 사이에는 생각보다 큰 틈이 있어요. 말뿐인 노력과 진짜 노력을 가르는 것.";

export const metadata: Metadata = {
  alternates: { canonical: "/guide/i-will-try" },
  openGraph: { type: "article", siteName: "이별노트", locale: "ko_KR", title: TITLE, description: DESC, images: [{ url: "/og/guide-i-will-try.png", width: 1200, height: 630 }] },
  title: `${TITLE} — 이별노트`,
  description: "\"노력할게\", \"변할게\"라고 했는데 왜 달라지지 않을까요. 마음과 행동 사이의 틈, 실제로 사람을 바꾸는 구체적인 계획, 그리고 진짜 노력이 무엇에서 시작되는지 연구로 정리했어요.",
};

const REFS = [
  "Sheeran, P. (2002). Intention–behavior relations: A conceptual and empirical review. European Review of Social Psychology, 12(1), 1–36.",
  "Webb, T. L., & Sheeran, P. (2006). Does changing behavioral intentions engender behavior change? A meta-analysis of the experimental evidence. Psychological Bulletin, 132(2), 249–268.",
  "Gollwitzer, P. M. (1999). Implementation intentions: Strong effects of simple plans. American Psychologist, 54(7), 493–503.",
  "Gollwitzer, P. M., & Sheeran, P. (2006). Implementation intentions and goal achievement: A meta-analysis of effects and processes. Advances in Experimental Social Psychology, 38, 69–119.",
  "Hudson, N. W., & Fraley, R. C. (2015). Volitional personality trait change: Can people choose to change their personality traits? Journal of Personality and Social Psychology, 109(3), 490–507.",
  "Reis, H. T., Clark, M. S., & Holmes, J. G. (2004). Perceived partner responsiveness as an organizing construct in the study of intimacy and closeness. In D. J. Mashek & A. Aron (Eds.), Handbook of closeness and intimacy (pp. 201–225). Erlbaum.",
];

const PAIRS = [
  ["연락 잘할게", "회의 끝나면 바로 한 줄 남길게. 늦어질 것 같으면 그 전에 말할게."],
  ["화 안 낼게", "목소리가 커질 것 같으면 '10분만 쉬었다 얘기하자'고 말하고, 10분 뒤에 꼭 돌아올게."],
  ["신경 쓸게", "네가 서운했던 건 내가 약속을 말없이 바꿨을 때였지. 바뀌면 바로 이유랑 같이 말할게."],
];

export default function IWillTryPost() {
  return (
    <ArticleShell slug="i-will-try" kicker="심리 노트 · 나를 돌아보기" title={TITLE}>
      <Paper tilt className="mb-4 mt-6">
        <blockquote className="flex flex-col gap-3 font-serif text-[20px] leading-9 md:text-[22px]">
          <p>&ldquo;노력할게.&rdquo; 그 말을 몇 번이나 들었을까요.</p>
          <p className="text-secondary-foreground">어쩌면 나도, 그 말을 몇 번이나 했을까요.</p>
        </blockquote>
      </Paper>

      <P>
        싸우고 나면 &ldquo;앞으로 노력할게&rdquo;로 끝나요. 그리고 몇 주 뒤, 같은 일로 또 싸워요.
        상대가 거짓말을 한 걸까요? 대부분은 아니에요. 그 순간에는 정말 그렇게 마음먹었을 거예요.
        문제는 <Marked>마음먹는 것과 실제로 달라지는 것 사이에 생각보다 큰 틈이 있다</Marked>는 거예요.
      </P>

      <H2>마음과 행동 사이의 틈</H2>
      <ol className="flex flex-col gap-8">
        <Finding n={1} title="하겠다고 마음먹은 일의 상당수는 행동으로 이어지지 않아요" source="Sheeran, 2002">
          <p>
            건강, 운동, 공부 등 여러 분야의 연구를 모아 보면, 사람들이 하겠다고 마음먹은 일 중 적지 않은 부분이 실제 행동으로 이어지지 않았어요.
            &lsquo;하려고 했는데 안 한 사람&rsquo;이 가장 흔한 실패 유형이었어요.
          </p>
        </Finding>
        <Finding n={2} title="마음을 크게 바꿔도, 행동은 그보다 훨씬 작게 바뀌어요" source="Webb & Sheeran, 2006">
          <p>
            실험으로 사람들의 의도를 바꿨을 때, 행동도 바뀌긴 했지만 의도가 바뀐 정도보다 훨씬 작게 바뀌었어요.
            &ldquo;정말 바뀌어야겠다&rdquo;는 진심만으로는 부족하다는 뜻이에요.
          </p>
        </Finding>
        <Finding n={3} title="'언제, 무엇을'까지 정하면 달라져요" source="Gollwitzer, 1999; Gollwitzer & Sheeran, 2006">
          <p>
            &ldquo;~하면, ~하겠다&rdquo;처럼 상황과 행동을 미리 짝지어 둔 계획을 세운 사람들은, 목표만 정한 사람들보다 목표를 이루는 정도가 뚜렷하게 높았어요.
            그 상황이 오면 고민할 틈 없이 정해 둔 행동이 나오기 때문이에요.
          </p>
        </Finding>
        <Finding n={4} title="사람은 원하면 실제로 조금씩 바뀌어요" source="Hudson & Fraley, 2015">
          <p>
            성격을 바꾸고 싶다고 한 사람들을 몇 달 동안 추적했더니, 바라던 방향으로 실제로 조금씩 바뀌었어요.
            구체적인 실천 계획을 세우도록 도운 경우 변화가 더 잘 나타났어요. &ldquo;사람은 안 변해&rdquo;는 반만 맞는 말이에요.
          </p>
        </Finding>
      </ol>

      <IntentionGapDoodle />

      <H2>진짜 노력은 이해에서 시작해요</H2>
      <P>
        그런데 계획만으로도 부족한 게 있어요. <Marked>무엇을 바꿔야 하는지 정확히 알아야</Marked> 계획을 세울 수 있어요.
        &ldquo;노력할게&rdquo;가 늘 그대로였던 건, 상대가 왜 아팠는지 모른 채 말만 했기 때문일 수 있어요.
        나는 노력한다고 생각하지만, 상대가 바란 것과 다른 곳에서 애쓰고 있었던 거예요.
      </P>
      <P>
        친밀감 연구에서 관계를 가깝게 만드는 핵심은 &lsquo;상대가 나를 이해하고 있다고 느끼는 것&rsquo;이에요(Reis 외, 2004).
        그래서 진짜 노력은 이렇게 들려요. 막연한 약속이 아니라, 상대의 마음을 정확히 짚은 구체적인 약속이에요.
      </P>
      <ul className="flex flex-col gap-5">
        {PAIRS.map(([vague, real]) => (
          <li key={vague} className="flex flex-col gap-1.5">
            <span className="text-[16px] leading-7 text-muted-foreground line-through decoration-muted-foreground/50">&ldquo;{vague}&rdquo;</span>
            <span className="font-hand text-[23px] leading-snug text-primary">&ldquo;{real}&rdquo;</span>
          </li>
        ))}
      </ul>

      <H2>다시 만나게 된다면</H2>
      <P>
        재회할 때 가장 많이 하는 말이 &ldquo;이번엔 달라질게&rdquo;예요. 그리고 상대가 가장 믿기 어려워하는 말이기도 해요.
        이미 몇 번 들었기 때문이에요. 그래서 다시 만나기 전에 필요한 건 약속의 크기가 아니라 <Marked>약속의 구체성</Marked>이에요.
        우리가 어디서 엇갈렸는지 알고, 그 상황에서 무엇을 다르게 할지 말할 수 있을 때, 그 말은 다르게 들려요.
      </P>
      <P>
        그리고 무엇보다, 말보다 먼저 행동이 보여야 해요. 다시 연락할 때 첫 메시지를 어떻게 쓰면 좋은지는
        <Link href="/guide/first-message" className="underline underline-offset-4"> 이 글</Link>에 정리해 두었어요.
      </P>
      <p className="font-hand text-[26px] leading-9 text-primary">&ldquo;노력할게&rdquo;보다 &ldquo;그때 네가 아팠던 건 이거였지&rdquo;가 먼저예요.</p>

      <AnalyzeCta
        title="우리가 같은 일로 반복해서 부딪힌 지점은 어디였을까요"
        body="카톡 대화를 올리면 두 사람이 자꾸 같은 데서 부딪힌 고리를 실제 말풍선으로 찾아 드려요. 무엇을 바꿔야 할지 알아야, 노력이 말에서 행동이 돼요. 대화는 이 기기 안에서 읽고 서버에 저장하지 않아요."
      />
      <References items={REFS} />
    </ArticleShell>
  );
}
