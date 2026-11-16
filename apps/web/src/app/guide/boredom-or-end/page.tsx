/**
 * 심리 노트: 권태기였을까, 끝이었을까.
 * 근거: 권태가 나중의 만족을 떨어뜨림(Tsapelas, Aron & Orbuch 2009), 새롭고 신나는 활동이 관계 질을 높임(Aron 외 2000),
 * 긍정 감정이 사라진 '정서적 거리두기'는 이혼한 부부 중 늦게 이혼한 쪽의 특징(Gottman & Levenson 2000, 2002), 네 기수(Gottman 1994).
 */
import type { Metadata } from "next";
import Link from "next/link";
import {
  AnalyzeCta, ArticleShell, Finding, H2, Marked, P, Paper, References,
} from "@/components/guide/article";
import { BoredomForkDoodle } from "@/components/guide/post-doodles";

export const metadata: Metadata = {
  alternates: { canonical: "/guide/boredom-or-end" },
  openGraph: { type: "article", siteName: "이별노트", locale: "ko_KR", title: "권태기였을까, 끝이었을까", description: "설렘이 줄어드는 건 거의 모든 관계에 와요. 권태와 끝을 가르는 신호와, 권태기로 헤어졌다면 알아야 할 것.", images: [{ url: "/og/guide-boredom-or-end.png", width: 1200, height: 630 }] },
  title: "권태기였을까, 끝이었을까 — 이별노트",
  description:
    "설렘이 사라진 건 권태기일까요, 마음이 끝난 걸까요. 권태가 관계에 미치는 영향, 권태와 끝을 구분하는 신호, 권태기로 헤어졌다면 알아야 할 것을 연구로 정리했어요.",
};

const REFS = [
  "Tsapelas, I., Aron, A., & Orbuch, T. (2009). Marital boredom now predicts less satisfaction 9 years later. Psychological Science, 20(5), 543–545.",
  "Aron, A., Norman, C. C., Aron, E. N., McKenna, C., & Heyman, R. E. (2000). Couples' shared participation in novel and arousing activities and experienced relationship quality. Journal of Personality and Social Psychology, 78(2), 273–284.",
  "Gottman, J. M., & Levenson, R. W. (2000). The timing of divorce: Predicting when a couple will divorce over a 14-year period. Journal of Marriage and the Family, 62(3), 737–745.",
  "Gottman, J. M., & Levenson, R. W. (2002). A two-factor model for predicting when a couple will divorce: Exploratory analyses using 14-year longitudinal data. Family Process, 41(1), 83–96.",
  "Gottman, J. M. (1994). What predicts divorce? The relationship between marital processes and marital outcomes. Lawrence Erlbaum Associates.",
];

export default function BoredomPost() {
  return (
    <ArticleShell slug="boredom-or-end" kicker="심리 노트 · 관계" title="권태기였을까, 끝이었을까">
      <Paper tilt className="mb-4 mt-6">
        <blockquote className="flex flex-col gap-3 font-serif text-[20px] leading-9 md:text-[22px]">
          <p>설렘이 줄어드는 건 거의 모든 관계에 와요.</p>
          <p className="text-secondary-foreground">끝을 가르는 건 설렘이 아니라, 그 뒤에 서로를 대하는 방식이에요.</p>
        </blockquote>
      </Paper>

      <BoredomForkDoodle />

      <H2>권태는 생각보다 오래 영향을 줘요</H2>
      <ol className="flex flex-col gap-8">
        <Finding n={1} title="지금의 지루함은 9년 뒤의 낮은 만족과 이어져 있었어요" source="Tsapelas, Aron & Orbuch, 2009">
          <p>
            부부 123쌍을 결혼 7년 차와 16년 차에 조사한 연구에서, 7년 차에 &lsquo;관계가 틀에 박혔다&rsquo;고 느낀 사람일수록 9년 뒤의 만족이 낮았어요.
            연구자들은 지루함이 <Marked>두 사람의 가까움을 줄이고, 줄어든 가까움이 만족을 떨어뜨린다</Marked>고 설명했어요.
          </p>
        </Finding>
        <Finding n={2} title="새로운 걸 함께 하면 다시 가까워져요" source="Aron 외, 2000">
          <p>
            커플에게 새롭고 조금 신나는 활동을 함께 하게 한 실험에서, 그런 활동을 한 커플은 익숙한 활동을 한 커플보다 관계의 질을 더 높게 느꼈어요.
            권태는 사랑이 끝났다는 신호라기보다, 함께 새로운 걸 하지 않게 됐다는 신호일 수 있어요.
          </p>
        </Finding>
      </ol>

      <H2>권태와 끝을 가르는 신호</H2>
      <P>가트먼의 연구는 관계가 끝나는 길이 두 가지라고 말해요. 하나는 싸울 때 서로를 깎아내리는 길, 다른 하나는 아예 감정이 사라지는 길이에요.</P>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="flex flex-col gap-2 rounded-xl bg-card p-5 ring-1 ring-border">
          <span className="font-serif text-lg">권태에 가까운 모습</span>
          <ul className="flex flex-col gap-1.5 text-[15px] leading-7 text-secondary-foreground">
            <li>대화가 일상 보고로 줄었지만, 다정함은 남아 있어요</li>
            <li>새로운 걸 하자고 하면 응해요</li>
            <li>서운하다고 하면 미안해하고 노력해요</li>
          </ul>
        </div>
        <div className="flex flex-col gap-2 rounded-xl bg-card p-5 ring-1 ring-border">
          <span className="font-serif text-lg">끝에 가까운 모습</span>
          <ul className="flex flex-col gap-1.5 text-[15px] leading-7 text-secondary-foreground">
            <li>비꼬거나 무시하는 말이 늘었어요 (경멸)</li>
            <li>서운하다는 말에 반응이 없어요 (담쌓기)</li>
            <li>싸워도 화도, 다정함도 없이 덤덤해요</li>
          </ul>
        </div>
      </div>
      <P>
        특히 마지막, 갈등할 때 긍정적인 감정이 적고 덤덤한 모습은, 14년 동안 부부를 추적한 연구에서 결혼 후 비교적 늦게 이혼한 부부들의 특징이었어요(Gottman &amp; Levenson, 2000, 2002).
        서로를 깎아내리며 크게 싸운 부부는 일찍, 감정이 식어 간 부부는 늦게 헤어지는 경향이 있었어요.
        <Marked> 싸움이 없다고 다 괜찮은 건 아니에요.</Marked>
      </P>

      <H2>권태기로 헤어졌다면</H2>
      <P>
        권태기 때문에 헤어졌다면, 사랑이 완전히 끝났다기보다 함께하는 방식이 굳어 버렸을 가능성이 있어요.
        다시 만난다면 예전처럼 지내는 것만으로는 같은 자리로 돌아가요. 무엇이 둘 사이의 가까움을 줄였는지, 언제부터 대화가 일상 보고만 남았는지 아는 게 먼저예요.
      </P>
      <p className="font-hand text-[26px] leading-9 text-primary">설렘은 돌아오는 게 아니라, 다시 만드는 거예요.</p>
      <P>
        서로를 깎아내리는 말버릇이 있었는지는 <Link href="/guide/four-horsemen" className="text-primary underline underline-offset-4">관계를 끝내는 네 가지 말버릇</Link>에서 확인해 볼 수 있어요.
      </P>

      <AnalyzeCta
        title="우리 대화는 언제부터 식어 갔을까요"
        body="카톡 대화를 올리면 달마다 대화량과 다정한 말, 갈등의 변화를 계산해서 대화가 식어 간 흐름을 보여 드려요. 권태였는지, 서로를 밀어낸 고리가 있었는지 실제 말풍선으로 짚어 드려요. 대화는 이 기기 안에서 읽고 서버에 저장하지 않아요."
      />
      <References items={REFS} />
    </ArticleShell>
  );
}
