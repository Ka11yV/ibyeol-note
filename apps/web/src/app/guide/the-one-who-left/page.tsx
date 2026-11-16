/**
 * 심리 노트: 헤어지자고 한 사람은 괜찮을까 — 이별을 통보한 쪽의 심리.
 * 근거: 거절한 쪽의 죄책감·상대의 지속적 접근을 부담으로 느낌(Baumeister 외 1993),
 * 통보한 쪽도 비용이 있지만 우울·반추는 통보받은 쪽이 더 큼(Perilloux & Buss 2008),
 * 떠날지 고민할 때 상대를 생각함·양가감정(Joel 외 2018).
 * 쓰지 않는 것: "통보한 쪽은 반드시 후회한다" 같은 단정.
 */
import type { Metadata } from "next";
import {
  AnalyzeCta, ArticleShell, Finding, H2, Marked, P, Paper, References,
} from "@/components/guide/article";
import { OneWhoLeftScaleDoodle } from "@/components/guide/post-doodles";

export const metadata: Metadata = {
  alternates: { canonical: "/guide/the-one-who-left" },
  openGraph: { type: "article", siteName: "이별노트", locale: "ko_KR", title: "헤어지자고 한 사람은 괜찮을까", description: "먼저 떠난 사람의 죄책감과 오래 고민한 시간, 그리고 다시 연락했을 때 어떻게 받아들이는지.", images: [{ url: "/og/guide-the-one-who-left.png", width: 1200, height: 630 }] },
  title: "헤어지자고 한 사람은 괜찮을까: 이별을 통보한 쪽의 심리 — 이별노트",
  description:
    "먼저 헤어지자고 한 그 사람은 지금 어떤 마음일까요. 통보한 쪽의 죄책감, 오래 고민한 시간, 그리고 다시 연락했을 때 어떻게 받아들이는지 연구로 정리했어요.",
};

const REFS = [
  "Baumeister, R. F., Wotman, S. R., & Stillwell, A. M. (1993). Unrequited love: On heartbreak, anger, guilt, scriptlessness, and humiliation. Journal of Personality and Social Psychology, 64(3), 377–394.",
  "Perilloux, C., & Buss, D. M. (2008). Breaking up romantic relationships: Costs experienced and coping strategies deployed. Evolutionary Psychology, 6(1), 164–181.",
  "Joel, S., Impett, E. A., Spielmann, S. S., & MacDonald, G. (2018). How interdependent are stay/leave decisions? On staying in the relationship for the sake of the romantic partner. Journal of Personality and Social Psychology, 115(5), 805–824. https://doi.org/10.1037/pspi0000139",
  "Joel, S., MacDonald, G., & Page-Gould, E. (2018). Wanting to stay and wanting to go: Unpacking the content and structure of relationship stay/leave decision processes. Social Psychological and Personality Science, 9(6), 631–644. https://doi.org/10.1177/1948550617722834",
];

export default function OneWhoLeftPost() {
  return (
    <ArticleShell slug="the-one-who-left" kicker="심리 노트 · 상대의 마음" title="헤어지자고 한 사람은 괜찮을까">
      <Paper tilt className="mb-4 mt-6">
        <blockquote className="flex flex-col gap-3 font-serif text-[20px] leading-9 md:text-[22px]">
          <p>먼저 떠난 사람도 아파요. 다만 아픔의 모양이 달라요.</p>
          <p className="text-secondary-foreground">나는 상실을 견디고, 그 사람은 죄책감과 결정을 견뎌요.</p>
        </blockquote>
      </Paper>

      <OneWhoLeftScaleDoodle />

      <P>
        &ldquo;그렇게 쉽게 끝낼 수 있었다니.&rdquo; 통보받은 쪽에서는 상대가 아무렇지 않아 보여요.
        그런데 연구에서 보이는 통보한 쪽의 마음은 그렇게 단순하지 않아요.
      </P>

      <H2>연구로 본 통보한 쪽의 마음</H2>
      <ol className="flex flex-col gap-8">
        <Finding n={1} title="떠나는 쪽도 마음이 하나가 아니에요" source="Joel, MacDonald & Page-Gould, 2018">
          <p>
            관계를 이어갈지 끝낼지 고민하는 사람들을 조사한 연구에서, 참여자의 절반가량이 <Marked>남고 싶은 이유와 떠나고 싶은 이유를 동시에</Marked> 가지고 있었어요.
            통보한 사람도 마음이 한쪽으로만 정리된 채 떠난 게 아닐 수 있어요.
          </p>
        </Finding>
        <Finding n={2} title="떠날지 정할 때 상대를 생각해요" source="Joel, Impett, Spielmann & MacDonald, 2018">
          <p>
            만족스럽지 않은 관계에 있는 사람들도, 상대가 이 관계에 많이 기대고 있다고 느끼면 떠나기를 망설였어요.
            헤어지자는 결정에는 자기만이 아니라 상대에 대한 생각도 들어 있어요.
          </p>
        </Finding>
        <Finding n={3} title="죄책감을 느껴요" source="Baumeister, Wotman & Stillwell, 1993">
          <p>
            짝사랑을 거절한 쪽과 거절당한 쪽의 이야기를 비교한 연구에서, 거절한 사람들은 스스로 잘못한 건 없다고 생각하면서도 상대를 아프게 한 것에 죄책감을 느꼈어요.
          </p>
          <p>
            그리고 같은 연구에서 거절한 사람들의 상당수는 <Marked>상대가 계속 다가오는 것을 부담스럽고 불편하게</Marked> 느꼈어요.
            연인 사이의 이별을 직접 다룬 연구는 아니지만, 미안함이 있는 사람에게도 반복된 연락은 부담이 되기 쉬워요.
          </p>
        </Finding>
        <Finding n={4} title="아픔의 무게는 달라요" source="Perilloux & Buss, 2008">
          <p>
            이별의 비용을 비교한 연구에서, 통보받은 쪽은 통보한 쪽보다 우울, 자존감 하락, 같은 생각을 되풀이하는 반추를 더 많이 겪었어요.
            통보한 쪽은 대신 &lsquo;잔인한 사람&rsquo;으로 보일 수 있다는 부담을 졌어요.
          </p>
        </Finding>
      </ol>
      <p className="font-hand text-[26px] leading-9 text-primary">그 사람이 괜찮아 보이는 건, 이미 오래 아팠기 때문일 수도 있어요.</p>

      <H2>그래서, 통보한 사람에게 다가간다면</H2>
      <P>
        통보한 쪽의 마음에는 죄책감과 결정을 지키고 싶은 마음이 함께 있어요.
        이별 직후의 설득과 매달림은 그 결정을 더 단단하게 만들어요. 결정을 되돌리라는 압박으로 들리기 때문이에요.
      </P>
      <P>
        반대로 시간이 지나 감정이 가라앉은 뒤, 탓하지도 붙잡지도 않는 대화는 죄책감을 덜어 줘요.
        <Marked> 다시 이야기할 수 있는 사이가 되는 건, 그 사람이 나를 떠올릴 때 미안함보다 편안함이 먼저일 때예요.</Marked>
      </P>
      <div className="rounded-xl bg-muted/70 p-5 text-[16px] leading-7">
        상대가 연락하지 말라고 했거나 차단했다면 다시 연락하지 않는 게 맞아요. 그 결정을 존중하는 것이 그 사람이 나를 기억하는 방식을 지키는 일이기도 해요.
      </div>

      <H2>왜 헤어지자고 했는지, 대화에 남아 있어요</H2>
      <P>
        통보는 마지막 날 한 번에 생기지 않아요. 답이 짧아지고, 먼저 연락하는 횟수가 줄고, 서운하다는 말에 대한 반응이 달라지는 식으로 그 전부터 대화에 흔적이 남아요.
        언제부터 마음이 흔들렸는지 보면, 그 사람이 무엇을 견디기 어려웠는지도 보여요.
      </P>

      <AnalyzeCta
        title="그 사람의 마음은 언제부터 흔들렸을까요"
        body="카톡 대화를 올리면 대화가 식어 간 흐름과, 그 사람이 멀어지기 시작한 장면을 실제 말풍선으로 짚어 드려요. 다시 연락해도 괜찮은지, 괜찮다면 어떤 말로 시작할지도요. 대화는 이 기기 안에서 읽고 서버에 저장하지 않아요."
      />
      <References items={REFS} />
    </ArticleShell>
  );
}
