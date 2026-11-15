/**
 * 심리 노트: "헤어지자"를 자주 말하는 연인.
 * 근거: 항의 행동(Bowlby 1973, Mikulincer & Shaver 2007), 헤어졌다 다시 만나는 관계는 만족·헌신 낮고 불확실성 큼(Dailey 외 2009),
 * 헤어졌다 다시 만나는 관계에서 신체 폭력·언어 폭력 보고가 더 많음(Halpern-Meekin 외 2013, 인과 아님을 밝힘).
 */
import type { Metadata } from "next";
import {
  AnalyzeCta, ArticleShell, Finding, H2, Marked, P, Paper, References,
} from "@/components/guide/article";
import { BreakupThreatDoodle } from "@/components/guide/post-doodles";

export const metadata: Metadata = {
  alternates: { canonical: "/guide/breakup-threats" },
  openGraph: { type: "article", siteName: "이별노트", locale: "ko_KR", title: "“헤어지자”를 자주 말하는 연인", description: "화가 나면 \"헤어지자\", 다음 날엔 \"미안해\". 이별을 자주 꺼내는 마음과, 그 말이 관계에 남기는 것.", images: [{ url: "/og/guide-breakup-threats.png", width: 1200, height: 630 }] },
  title: "\"헤어지자\"를 자주 말하는 연인 — 이별노트",
  description:
    "화가 나면 \"헤어지자\", 다음 날엔 \"미안해\". 이별을 자주 꺼내는 마음, 그리고 그 말이 관계에 남기는 것을 애착 연구로 정리했어요.",
};

const REFS = [
  "Bowlby, J. (1973). Attachment and loss: Vol. 2. Separation: Anxiety and anger. Basic Books.",
  "Mikulincer, M., & Shaver, P. R. (2007). Attachment in adulthood: Structure, dynamics, and change. Guilford Press.",
  "Dailey, R. M., Pfiester, A., Jin, B., Beck, G., & Clark, G. (2009). On-again/off-again dating relationships: How are they different from other dating relationships? Personal Relationships, 16(1), 23–47.",
  "Halpern-Meekin, S., Manning, W. D., Giordano, P. C., & Longmore, M. A. (2013). Relationship churning, physical violence, and verbal abuse in young adult relationships. Journal of Marriage and Family, 75(1), 2–12.",
];

export default function BreakupThreatsPost() {
  return (
    <ArticleShell slug="breakup-threats" kicker="심리 노트 · 갈등" title="“헤어지자”를 자주 말하는 연인">
      <Paper tilt className="mb-4 mt-6">
        <blockquote className="flex flex-col gap-3 font-serif text-[20px] leading-9 md:text-[22px]">
          <p>&ldquo;헤어지자&rdquo;는 많은 경우, 헤어지고 싶다는 말이 아니에요.</p>
          <p className="text-secondary-foreground">&ldquo;나 좀 붙잡아 줘&rdquo;라는 말이 가장 아프게 나온 모양이에요.</p>
        </blockquote>
      </Paper>

      <BreakupThreatDoodle />

      <H2>헤어지자는 말 뒤에 있는 마음</H2>
      <P>
        애착 이론에서는 관계가 흔들린다고 느낄 때 상대의 반응을 끌어내려고 하는 행동을 &lsquo;항의 행동&rsquo;이라고 불러요(Bowlby, 1973).
        연락을 계속하거나, 일부러 답을 안 하거나, 질투를 유발하는 것처럼요. <Marked>&ldquo;헤어지자&rdquo;는 그중 가장 센 항의 행동</Marked>이에요.
      </P>
      <P>
        불안이 높은 사람은 관계의 위협을 크게 느끼고 상대에게서 확인을 받으려는 경향이 있어요(Mikulincer &amp; Shaver, 2007).
        &ldquo;헤어지자&rdquo;고 했는데 상대가 붙잡으면, 그 순간만큼은 &lsquo;나를 아직 원하는구나&rsquo;라는 확인을 받아요. 그래서 반복돼요.
      </P>

      <H2>그런데 반복되면 남는 것</H2>
      <ol className="flex flex-col gap-8">
        <Finding n={1} title="관계의 바닥이 흔들려요" source="Dailey 외, 2009">
          <p>
            헤어지고 다시 만나기를 반복한 연인들은 그렇지 않은 연인들보다 관계 만족과 헌신이 낮고, 관계가 어디로 가는지에 대한 불확실성이 컸어요.
            말로만 하는 이별도, 듣는 사람에게는 매번 작은 이별이에요.
          </p>
        </Finding>
        <Finding n={2} title="갈등이 거칠어지기 쉬워요" source="Halpern-Meekin 외, 2013">
          <p>
            젊은 연인 약 800명을 조사한 연구에서, 헤어졌다 다시 만나기를 반복한 연인은 안정적인 연인보다 신체적 폭력을 보고한 비율이 약 두 배, 언어 폭력은 약 1.5배였어요.
            연구자들은 반복이 폭력을 만든다기보다, 둘 다 <Marked>갈등이 커지는 걸 멈추기 어려운 관계</Marked>에서 함께 나타난다고 봤어요.
          </p>
        </Finding>
      </ol>
      <p className="font-hand text-[26px] leading-9 text-primary">&ldquo;헤어지자&rdquo;가 쉬워질수록, 진짜 이별도 쉬워져요.</p>

      <H2>말하는 쪽이 나라면</H2>
      <P>
        화가 나면 이별을 꺼내게 된다면, 그 말 대신 진짜 하고 싶은 말을 찾아보세요. 대부분은 이런 말이에요.
      </P>
      <Paper className="my-2">
        <ul className="flex flex-col gap-3 font-hand text-[24px] leading-9 text-primary">
          <li>&ldquo;나 지금 많이 서운해&rdquo;</li>
          <li>&ldquo;내가 너한테 중요한지 모르겠어&rdquo;</li>
          <li>&ldquo;이 얘기 제대로 하고 싶어&rdquo;</li>
        </ul>
      </Paper>
      <P>너무 화가 나서 그 말조차 안 나온다면, &ldquo;지금은 화가 많이 나서 조금 있다가 얘기하자&rdquo;가 &ldquo;헤어지자&rdquo;보다 관계를 덜 다치게 해요.</P>

      <H2>듣는 쪽이 나라면</H2>
      <P>
        매번 붙잡는 게 지친다면, 붙잡는 대신 그 말 밑의 마음을 물어볼 수 있어요. &ldquo;헤어지고 싶은 거야, 아니면 지금 많이 서운한 거야?&rdquo;
        그리고 이별을 협상의 도구로 쓰지 않기로 둘이 약속하는 것도 방법이에요.
      </P>
      <div className="rounded-xl bg-muted/70 p-5 text-[16px] leading-7">
        이별을 꺼내는 일이 위협, 폭언, 물건을 던지거나 몸을 다치게 하는 일과 함께 나타난다면 그건 다툼이 아니라 위험 신호예요.
        여성긴급전화 1366이나 경찰 112에 도움을 요청하세요.
      </div>

      <AnalyzeCta
        title="우리 대화에서 이별은 몇 번 오갔을까요"
        body="카톡 대화를 올리면 이별을 꺼낸 말과 그 말을 되돌린 말이 언제, 몇 번 오갔는지 세어 보여 드려요. 그 말 밑에 어떤 마음이 있었는지, 어떤 고리가 반복됐는지도 실제 말풍선으로 짚어 드려요. 대화는 이 기기 안에서 읽고 서버에 저장하지 않아요."
      />
      <References items={REFS} />
    </ArticleShell>
  );
}
