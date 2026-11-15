/**
 * 심리 노트: 다시 만난 연인이 또 헤어지는 이유.
 * 근거: 재회는 흔함(Halpern-Meekin 외 2013), 헤어졌다 다시 만나는 관계는 만족·헌신이 낮고 불확실성이 큼(Dailey 외 2009),
 * 결혼·동거 뒤에도 이어지면 불확실성·낮은 만족(Vennum 외 2014).
 * 결론: 재회 자체보다 '무엇이 반복됐는지 알고 바꾸는 것'이 중요. 재회를 말리는 글이 아니라 준비시키는 글.
 */
import type { Metadata } from "next";
import {
  AnalyzeCta, ArticleShell, Finding, H2, Marked, P, Paper, References,
} from "@/components/guide/article";
import { AgainLoopDoodle } from "@/components/guide/post-doodles";

export const metadata: Metadata = {
  alternates: { canonical: "/guide/getting-back-together-again" },
  openGraph: { type: "article", siteName: "이별노트", locale: "ko_KR", title: "다시 만난 연인이 또 헤어지는 이유", description: "재회는 흔하지만 같은 이유로 또 헤어지기도 해요. 두 번째를 다르게 만드는 조건.", images: [{ url: "/og/guide-getting-back-together-again.png", width: 1200, height: 630 }] },
  title: "다시 만난 연인이 또 헤어지는 이유 — 이별노트",
  description:
    "재회는 생각보다 흔하지만, 같은 이유로 또 헤어지는 연인도 많아요. 헤어졌다 다시 만나는 관계에 대한 연구와, 두 번째는 다르게 만드는 조건을 정리했어요.",
};

const QUESTIONS = [
  "우리는 무엇 때문에 헤어졌나요? 마지막 싸움 말고, 그 전부터 반복된 것",
  "그 문제에서 나의 몫은 무엇이었고, 그건 지금 실제로 바뀌었나요?",
  "다시 만나고 싶은 이유가 그 사람인가요, 혼자인 지금이 힘들어서인가요?",
  "같은 장면이 다시 오면, 이번엔 무엇을 다르게 말할 건가요?",
];

const REFS = [
  "Halpern-Meekin, S., Manning, W. D., Giordano, P. C., & Longmore, M. A. (2013). Relationship churning in emerging adulthood: On/off relationships and sex with an ex. Journal of Adolescent Research, 28(2), 166–188.",
  "Dailey, R. M., Pfiester, A., Jin, B., Beck, G., & Clark, G. (2009). On-again/off-again dating relationships: How are they different from other dating relationships? Personal Relationships, 16(1), 23–47.",
  "Vennum, A., Lindstrom, R., Monk, J. K., & Adams, R. (2014). \"It's complicated\": The continuity and correlates of cycling in cohabiting and marital relationships. Journal of Social and Personal Relationships, 31(3), 410–430.",
];

export default function AgainPost() {
  return (
    <ArticleShell slug="getting-back-together-again" kicker="심리 노트 · 재회" title="다시 만난 연인이 또 헤어지는 이유">
      <Paper tilt className="mb-4 mt-6">
        <blockquote className="flex flex-col gap-3 font-serif text-[20px] leading-9 md:text-[22px]">
          <p>다시 만나는 건 어렵지 않을 수 있어요.</p>
          <p className="text-secondary-foreground">어려운 건, 같은 이유로 다시 헤어지지 않는 거예요.</p>
        </blockquote>
      </Paper>

      <AgainLoopDoodle />

      <H2>재회는 흔해요, 그리고 반복도 흔해요</H2>
      <ol className="flex flex-col gap-8">
        <Finding n={1} title="연인 10명 중 4명 이상이 다시 만나요" source="Halpern-Meekin 외, 2013">
          <p>
            17~24세 연인 약 800명을 조사한 연구에서, 최근 2년 사이 연애한 사람의 약 44%가 헤어진 뒤 같은 사람과 다시 만난 적이 있었어요.
          </p>
        </Finding>
        <Finding n={2} title="헤어졌다 다시 만나는 관계는 더 흔들려요" source="Dailey 외, 2009">
          <p>
            헤어지고 다시 만나기를 반복한 연인들은 그렇지 않은 연인들보다 관계 만족과 헌신이 낮고, 갈등과 &lsquo;이 관계가 어디로 가는지&rsquo;에 대한 불확실성이 컸어요.
          </p>
        </Finding>
        <Finding n={3} title="그 흔들림은 결혼 뒤에도 이어질 수 있어요" source="Vennum 외, 2014">
          <p>
            동거하거나 결혼한 부부를 조사한 연구에서도, 헤어졌다 다시 만나는 일이 이어진 부부는 관계의 미래에 대한 불확실성이 더 크고 만족은 더 낮았어요.
          </p>
        </Finding>
      </ol>
      <P>
        이 연구들이 말하는 건 &lsquo;재회하지 마세요&rsquo;가 아니에요. <Marked>아무것도 바뀌지 않은 채 다시 만나면, 같은 장면이 다시 온다</Marked>는 거예요.
      </P>

      <H2>또 헤어지는 세 가지 이유</H2>
      <div className="flex flex-col divide-y divide-border border-y border-border">
        {[
          ["헤어진 이유를 이야기하지 않고 다시 만나요", "다시 만나는 순간의 반가움이 커서, 왜 헤어졌는지는 덮어 두기 쉬워요. 덮어 둔 문제는 몇 주, 몇 달 뒤 같은 모습으로 돌아와요."],
          ["외로움이 다시 만나게 해요", "혼자인 시간이 힘들어서, 익숙한 사람이 그리워서 다시 만나기도 해요. 그 마음은 진짜지만, 헤어진 이유를 해결해 주지는 않아요."],
          ["한 사람만 바뀌기로 해요", "\"내가 다 고칠게\"로 시작한 재회는 오래가기 어려워요. 고리는 두 사람의 방식이 맞물려 생긴 거라, 한쪽만 애쓰면 지쳐서 같은 자리로 돌아가요."],
        ].map(([t, d]) => (
          <div key={t} className="flex flex-col gap-2 py-5">
            <p className="font-serif text-lg leading-7">{t}</p>
            <p className="text-[16px] leading-7 text-secondary-foreground">{d}</p>
          </div>
        ))}
      </div>

      <H2>두 번째는 다르게 만드는 질문</H2>
      <P>다시 만나기 전에, 혹은 다시 만나고 싶다는 마음이 들 때 스스로에게 물어봐요.</P>
      <Paper className="my-2">
        <ol className="flex flex-col gap-4">
          {QUESTIONS.map((q, i) => (
            <li key={q} className="flex gap-3 text-[17px] leading-8">
              <span className="font-hand text-[26px] leading-8 text-primary">{i + 1}</span>
              <span>{q}</span>
            </li>
          ))}
        </ol>
      </Paper>
      <p className="font-hand text-[26px] leading-9 text-primary">이 질문에 답할 수 있다면, 두 번째는 첫 번째와 달라질 수 있어요.</p>

      <H2>반복된 장면은 대화에 남아 있어요</H2>
      <P>
        싸움의 주제는 매번 달라도 흐름은 비슷해요. 답이 늦어지고, 한 사람이 확인하고, 다른 사람이 피하고, 서운함이 쌓여요.
        이 흐름은 기억보다 대화 기록에 더 정확하게 남아 있어요. 다시 만나기 전에 이 흐름을 보는 것만으로도 같은 자리에서 멈출 수 있어요.
      </P>
      <div className="rounded-xl bg-muted/70 p-5 text-[16px] leading-7">
        상대가 연락하지 말라고 했거나 차단했다면, 재회를 준비하기보다 그 결정을 존중하는 게 맞아요.
      </div>

      <AnalyzeCta
        title="우리는 어떤 장면에서 반복해서 멈췄을까요"
        body="카톡 대화를 올리면 두 사람 사이에서 되풀이된 고리를 단계별로 찾아, 실제 말풍선과 함께 보여 드려요. 다시 연락해도 괜찮은지, 다시 만난다면 무엇을 다르게 해야 하는지도요. 대화는 이 기기 안에서 읽고 서버에 저장하지 않아요."
      />
      <References items={REFS} />
    </ArticleShell>
  );
}
