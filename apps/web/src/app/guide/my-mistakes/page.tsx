/**
 * 심리 노트: 헤어지고 나서야 내 잘못이 보여요.
 * 근거: 이별 뒤의 성장(Tashiro & Frazier 2003), 이별과 자기 개념의 흔들림(Slotter, Gardner & Finkel 2010),
 * 이별을 돌아보는 것이 자기 개념을 회복시킴(Larson & Sbarra 2015), 자기 자비가 이별 뒤 회복을 도움(Sbarra, Smith & Mehl 2012),
 * 한 걸음 떨어져서 돌아보기(Kross, Ayduk & Mischel 2005).
 * 원칙: 자책을 키우지 않는다. 깨달음을 바로 상대에게 장문으로 보내지 않도록 안내한다.
 */
import type { Metadata } from "next";
import Link from "next/link";
import { AnalyzeCta, ArticleShell, Finding, H2, Marked, P, Paper, References } from "@/components/guide/article";
import { MyMistakesDoodle } from "@/components/guide/post-doodles";

const TITLE = "헤어지고 나서야 내 잘못이 보여요";
const DESC = "이별 뒤에야 보이는 것들. 자책으로 끝나지 않고 성장으로 이어지게 돌아보는 법.";

export const metadata: Metadata = {
  alternates: { canonical: "/guide/my-mistakes" },
  openGraph: { type: "article", siteName: "이별노트", locale: "ko_KR", title: TITLE, description: DESC, images: [{ url: "/og/guide-my-mistakes.png", width: 1200, height: 630 }] },
  title: `${TITLE} — 이별노트`,
  description: "헤어지고 나서야 내가 무엇을 잘못했는지 보일 때. 이별 뒤의 성장, 자책과 돌아보기의 차이, 회복을 돕는 자기 자비에 대한 연구로 후회를 성장으로 바꾸는 법을 정리했어요.",
};

const REFS = [
  "Tashiro, T., & Frazier, P. (2003). \"I'll never be in a relationship like that again\": Personal growth following romantic relationship breakups. Personal Relationships, 10(1), 113–128.",
  "Slotter, E. B., Gardner, W. L., & Finkel, E. J. (2010). Who am I without you? The influence of romantic breakup on the self-concept. Personality and Social Psychology Bulletin, 36(2), 147–160.",
  "Larson, G. M., & Sbarra, D. A. (2015). Participating in research on romantic breakups promotes emotional recovery via changes in self-concept clarity. Social Psychological and Personality Science, 6(4), 399–406.",
  "Sbarra, D. A., Smith, H. L., & Mehl, M. R. (2012). When leaving your ex, love yourself: Observational ratings of self-compassion predict the course of emotional recovery following marital separation. Psychological Science, 23(3), 261–269.",
  "Kross, E., Ayduk, O., & Mischel, W. (2005). When asking \"why\" does not hurt: Distinguishing rumination from reflective processing of negative emotions. Psychological Science, 16(9), 709–715.",
];

const INSIGHTS = [
  ["사랑은 운명이라고만 생각했어요", "맞는 사람이면 애쓰지 않아도 될 줄 알았어요. 사랑은 배워 가는 것이기도 했어요.", "/guide/destiny-or-growth"],
  ["내 방식이 정답인 줄 알았어요", "내가 주고 싶은 사랑을 줬어요. 그 사람이 받고 싶은 사랑은 묻지 않았어요.", "/guide/love-languages"],
  ["나만 애쓴다고 느꼈어요", "그 사람의 방식을 이해하지 못한 채, 내 방식으로만 애썼는지도 몰라요.", "/guide/only-me-trying"],
  ["\"노력할게\"라고만 했어요", "무엇이 그 사람을 아프게 했는지 정확히 모른 채 한 약속이었어요.", "/guide/i-will-try"],
] as const;

const STEPS = [
  ["한 걸음 떨어져서 보기", "\"왜 나는 그랬을까\"를 내 눈이 아니라, 그 장면을 멀리서 보는 사람의 눈으로 다시 떠올려 보세요. 같은 질문도 덜 아프게, 더 또렷하게 보여요 (Kross 외, 2005)."],
  ["'그땐'을 '다음엔'으로 옮겨 적기", "잘못을 나열하는 데서 멈추지 말고, 옆에 '다음엔 이렇게 하겠다'를 한 줄씩 적어요. 자책이 계획으로 바뀌어요."],
  ["친구에게 하듯 나에게 말하기", "같은 실수를 한 친구에게 \"넌 왜 그 모양이야\"라고 하지 않잖아요. 나에게도 같은 말투로 말해 주세요."],
];

export default function MyMistakesPost() {
  return (
    <ArticleShell slug="my-mistakes" kicker="심리 노트 · 나를 돌아보기" title={TITLE}>
      <Paper tilt className="mb-4 mt-6">
        <blockquote className="flex flex-col gap-3 font-serif text-[20px] leading-9 md:text-[22px]">
          <p>함께일 때는 보이지 않던 것들이,</p>
          <p className="text-secondary-foreground">혼자가 되고 나서야 하나씩 보이기 시작했어요.</p>
        </blockquote>
      </Paper>

      <P>
        헤어지고 며칠, 몇 주가 지나면 그때는 몰랐던 장면들이 떠올라요. 그 말을 왜 했을까, 그때 왜 그렇게밖에 못 했을까.
        이 시간은 많이 아파요. 그런데 연구는 이 시간을 <Marked>무너지는 시간이 아니라 자라는 시간</Marked>으로 만들 수 있다고 말해요.
      </P>

      <H2>이별은 나를 흔들고, 나를 키워요</H2>
      <ol className="flex flex-col gap-8">
        <Finding n={1} title="이별 뒤 '나는 누구지'가 흔들려요" source="Slotter, Gardner & Finkel, 2010">
          <p>
            오래 함께한 사람은 나의 일부가 돼요. 그래서 이별 뒤에는 &lsquo;나는 어떤 사람인지&rsquo;가 흐릿해지고, 이 흐릿함이 이별의 아픔을 키웠어요.
            지금 내가 낯설게 느껴진다면, 그건 이상한 게 아니라 이별이 원래 그런 거예요.
          </p>
        </Finding>
        <Finding n={2} title="많은 사람이 이별 뒤의 성장을 이야기했어요" source="Tashiro & Frazier, 2003">
          <p>
            최근에 이별한 대학생들에게 이별 뒤 달라진 점을 물었더니, 대부분이 괴로움과 함께 긍정적인 변화도 이야기했어요.
            더 단단해진 나, 관계에서 내가 원하는 것에 대한 깨달음, 다음 관계에서 다르게 하고 싶은 것들이었어요.
          </p>
        </Finding>
        <Finding n={3} title="이별을 차분히 돌아보는 것 자체가 회복을 도왔어요" source="Larson & Sbarra, 2015">
          <p>
            이별에 대해 여러 번 돌아보고 이야기한 사람들은 &lsquo;나는 누구인지&rsquo;를 더 또렷하게 되찾았고, 그렇게 되찾은 만큼 외로움도 줄었어요.
            피하지 않고 돌아보는 게 오히려 마음을 정리하는 길이었어요.
          </p>
        </Finding>
        <Finding n={4} title="나에게 너그러운 사람이 더 잘 회복했어요" source="Sbarra, Smith & Mehl, 2012">
          <p>
            이혼한 사람들이 이별에 대해 이야기하는 모습을 관찰했더니, 자기 자신을 너그럽게 대하는 사람일수록 몇 달 뒤 마음이 더 잘 회복돼 있었어요.
            <Marked>내 잘못을 보는 것과 나를 미워하는 것은 달라요.</Marked>
          </p>
        </Finding>
      </ol>

      <H2>헤어지고 나서 흔히 보이는 것들</H2>
      <P>이별을 겪은 사람들이 자주 이야기하는 깨달음이에요. 하나하나가 연구로 이어져 있어서, 더 깊이 읽어 볼 수 있게 글을 연결해 두었어요.</P>
      <ul className="flex flex-col gap-5">
        {INSIGHTS.map(([head, body, href]) => (
          <li key={head} className="flex flex-col gap-1.5">
            <span className="font-hand text-[24px] leading-tight text-primary">{head}</span>
            <p className="text-[17px] leading-8 text-secondary-foreground">
              {body} <Link href={href} className="text-[15px] underline underline-offset-4">더 읽기</Link>
            </p>
          </li>
        ))}
      </ul>

      <MyMistakesDoodle />

      <H2>자책이 아니라 돌아보기가 되려면</H2>
      <ol className="flex flex-col gap-5">
        {STEPS.map(([head, body], i) => (
          <li key={head} className="grid grid-cols-[28px_1fr] gap-x-3 gap-y-1">
            <span className="font-serif text-2xl leading-8 tabular-nums text-primary">{i + 1}</span>
            <h3 className="font-serif text-xl leading-8">{head}</h3>
            <p className="col-start-2 text-[17px] leading-8 text-secondary-foreground">{body}</p>
          </li>
        ))}
      </ol>

      <H2>깨달음을 바로 보내지는 마세요</H2>
      <P>
        내 잘못이 보이면 그 사람에게 당장 말하고 싶어져요. &ldquo;이제야 알았어, 내가 다 잘못했어&rdquo;로 시작하는 긴 메시지요.
        하지만 이별 직후의 장문은 상대에게 부담이 되기 쉽고, 아직 정리되지 않은 깨달음은 말보다 행동으로 보여 줄 때 더 믿을 수 있어요.
      </P>
      <P>
        다시 만나기를 바란다면, 깨달음이 내 안에서 충분히 자리 잡을 시간을 주세요. 그 시간에 할 것은
        <Link href="/guide/no-contact" className="underline underline-offset-4"> 노컨택 글</Link>에, 나중에 연락한다면 첫 메시지를 어떻게 쓸지는
        <Link href="/guide/first-message" className="underline underline-offset-4"> 이 글</Link>에 정리해 두었어요.
      </P>
      <p className="font-hand text-[26px] leading-9 text-primary">헤어지고 나서야 보인 것들이, 다음 사랑을 다르게 만들어요.</p>

      <AnalyzeCta
        title="우리 대화에서 나는 어떤 모습이었을까요"
        body="기억은 나를 너무 탓하거나 너무 감싸기 쉬워요. 카톡 대화를 올리면 두 사람이 반복한 고리와 그 안에서 내가 한 역할을 실제 말풍선으로 보여 드려요. 대화는 이 기기 안에서 읽고 서버에 저장하지 않아요."
      />
      <References items={REFS} />
    </ArticleShell>
  );
}
