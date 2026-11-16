/**
 * 심리 노트: 회피형은 헤어진 후 후회할까 — 뒤늦게 흔들리는 이유.
 * 많이 검색되는 '회피형 후회'를 다루되, 연구로 확인된 것과 아닌 것을 나눠 쓴다.
 * - 확인된 것: 비활성화로 덜 힘들다고 보고(Davis 2003), 억제는 지치면 무너짐(Mikulincer 2004),
 *   회피형은 상대를 다시 찾는 행동이 적고 혼자 대처(Davis 2003).
 * - 확인되지 않은 것: 회피형이 더 많이/언제 후회하는지, 얼마나 돌아오는지 (측정한 연구 없음) → 그렇게 밝힌다.
 */
import type { Metadata } from "next";
import Link from "next/link";
import {
  AnalyzeCta, ArticleShell, Finding, H2, Marked, P, Paper, References,
} from "@/components/guide/article";
import { AvoidantRegretDoodle } from "@/components/guide/post-doodles";

export const metadata: Metadata = {
  alternates: { canonical: "/guide/avoidant-regret" },
  openGraph: { type: "article", siteName: "이별노트", locale: "ko_KR", title: "회피형은 헤어진 후 후회할까: 뒤늦게 흔들리는 이유", description: "이별 직후엔 멀쩡하다가 뒤늦게 흔들린다는 말, 연구로 확인된 것과 아닌 것을 나눠 봤어요.", images: [{ url: "/og/guide-avoidant-regret.png", width: 1200, height: 630 }] },
  title: "회피형은 헤어진 후 후회할까: 뒤늦게 흔들리는 이유 — 이별노트",
  description:
    "회피형은 이별 직후엔 괜찮다가 뒤늦게 후회한다는 말, 사실일까요. 연구가 보여 주는 것과 아직 아무도 확인하지 못한 것, 그리고 후회해도 연락하지 않는 이유를 정리했어요.",
};

const REFS = [
  "Davis, D., Shaver, P. R., & Vernon, M. L. (2003). Physical, emotional, and behavioral reactions to breaking up: The roles of gender, age, emotional involvement, and attachment style. Personality and Social Psychology Bulletin, 29(7), 871–884.",
  "Mikulincer, M., Dolev, T., & Shaver, P. R. (2004). Attachment-related strategies during thought suppression: Ironic rebounds and vulnerable self-representations. Journal of Personality and Social Psychology, 87(6), 940–956.",
  "Mikulincer, M., & Shaver, P. R. (2007). Attachment in adulthood: Structure, dynamics, and change. Guilford Press.",
  "Christensen, A., & Heavey, C. L. (1990). Gender and social structure in the demand/withdraw pattern of marital conflict. Journal of Personality and Social Psychology, 59(1), 73–81.",
];

export default function AvoidantRegretPost() {
  return (
    <ArticleShell slug="avoidant-regret" kicker="심리 노트 · 애착" title="회피형은 헤어진 후 후회할까: 뒤늦게 흔들리는 이유">
      <Paper tilt className="mb-4 mt-6">
        <blockquote className="flex flex-col gap-3 font-serif text-[20px] leading-9 md:text-[22px]">
          <p>회피형의 후회는 늦게 오고, 조용히 와요.</p>
          <p className="text-secondary-foreground">그리고 후회한다고 해서 연락하는 건 아니에요.</p>
        </blockquote>
      </Paper>

      <AvoidantRegretDoodle />

      <P>
        커뮤니티에서 자주 듣는 말이 있어요. &ldquo;회피형은 헤어지고 바로는 멀쩡하다가, 몇 주나 몇 달 뒤에 후회한다.&rdquo;
        이 말에는 연구로 설명되는 부분과, 아직 아무도 확인하지 못한 부분이 섞여 있어요. 둘을 나눠서 볼게요.
      </P>

      <H2>연구로 설명되는 부분</H2>
      <ol className="flex flex-col gap-8">
        <Finding n={1} title="이별 직후엔 정말 덜 힘들다고 말해요" source="Davis 외, 2003">
          <p>
            5,000명이 넘는 사람의 이별 경험을 조사한 연구에서, 회피 성향이 높을수록 이별 뒤의 괴로움을 덜 보고했어요.
            감정을 꺼서 관계의 위협을 다루는 &lsquo;비활성화 전략&rsquo; 때문이에요(Mikulincer &amp; Shaver, 2007).
          </p>
        </Finding>
        <Finding n={2} title="꺼 둔 마음은 지치면 새어 나와요" source="Mikulincer, Dolev & Shaver, 2004">
          <p>
            이별 생각을 억누르게 한 실험에서, 회피 성향의 사람들은 평소에는 이별 생각을 잘 밀어냈어요.
            하지만 머리를 많이 써야 하는 일을 동시에 하게 하자 <Marked>억눌렀던 이별 생각이 다시 올라왔고, 자신을 부정적으로 보는 생각도 커졌어요.</Marked>
          </p>
          <p>
            일이 몰리거나, 아프거나, 혼자인 시간이 길어지는 때처럼 마음의 여유가 줄어들면 꺼 두는 장치가 약해질 수 있다는 뜻이에요.
            &lsquo;뒤늦은 후회&rsquo;라는 말은 이 모습을 가리키는 것일 수 있어요.
          </p>
        </Finding>
        <Finding n={3} title="거리가 생기면 좋은 기억이 남기 쉬워요" source="Mikulincer & Shaver, 2007 (이론)">
          <p>
            회피형에게 가까움은 부담이고 거리는 안전이에요. 관계가 끝나 거리가 충분히 생기면, 부담스러웠던 순간보다 좋았던 순간이 더 쉽게 떠오를 수 있어요.
            이건 애착 이론으로 설명한 가능성이고, 직접 측정한 연구 결과는 아니에요.
          </p>
        </Finding>
      </ol>

      <H2>아직 아무도 확인하지 못한 부분</H2>
      <div className="flex flex-col gap-3 rounded-xl bg-muted/70 p-5 text-[16px] leading-7">
        <p>
          <b className="font-medium">회피형이 다른 사람보다 더 많이 후회하는지, 언제 후회하는지, 얼마나 돌아오는지</b>를 측정한 연구는 찾을 수 없었어요.
          &ldquo;3주 뒤에 후회가 온다&rdquo;, &ldquo;회피형은 결국 돌아온다&rdquo; 같은 말은 경험담이에요.
        </p>
        <p>그래서 이 글은 &lsquo;회피형은 후회한다&rsquo;가 아니라 &lsquo;후회한다면 왜 그런지&rsquo;를 이야기해요.</p>
      </div>

      <H2>후회해도 연락하지 않는 이유</H2>
      <P>
        같은 연구(Davis 외, 2003)에서 회피 성향이 높은 사람들은 헤어진 상대를 다시 찾으려는 행동이 적었고, 혼자 해결하려는 대처를 훨씬 많이 썼어요.
        마음이 흔들려도 그 마음을 행동으로 옮기는 건 또 다른 문제예요. <Marked>회피형에게 먼저 연락하는 일은, 가장 피하고 싶은 &lsquo;가까워지는 일&rsquo;이기 때문이에요.</Marked>
      </P>
      <p className="font-hand text-[26px] leading-9 text-primary">그리워하는 것과 다가오는 것 사이에, 회피형에게는 긴 거리가 있어요.</p>

      <H2>그 사이에 내가 할 수 있는 것</H2>
      <ol className="flex flex-col gap-6">
        {[
          ["압박하지 않기", "회피형에게 감정이 쏟아지는 연락은 꺼 두는 장치를 더 세게 돌려요. 부부 갈등 연구에서 확인된, 한쪽이 다가갈수록 다른 쪽이 물러나는 '요구-철회' 패턴과 비슷한 고리예요(Christensen & Heavey, 1990). 흔들리던 마음도 압박 앞에서는 다시 닫혀요."],
          ["노컨택으로 거리 두기", "거리는 회피형에게 안전을 줘요. 그 안전 속에서만 꺼 둔 마음이 조용히 떠오를 수 있어요. 기다리라는 뜻이 아니라, 문을 닫는 행동을 멈추라는 뜻이에요."],
          ["연락이 온다면 가볍게 받기", "짧고 부담 없는 안부라면, 무거운 질문 없이 가볍게 답해요. \"왜 이제 연락해?\", \"우리 무슨 사이야?\"는 그 사람이 다시 문을 닫게 만들어요."],
        ].map(([t, d], i) => (
          <li key={t} className="grid grid-cols-[28px_1fr] gap-x-3 gap-y-1">
            <span className="font-serif text-2xl leading-8 tabular-nums text-primary">{i + 1}</span>
            <h3 className="font-serif text-xl leading-8">{t}</h3>
            <p className="col-start-2 text-[17px] leading-8 text-secondary-foreground">{d}</p>
          </li>
        ))}
      </ol>
      <p className="text-[15px] leading-7 text-muted-foreground">
        상대가 연락하지 말라고 했거나 차단했다면, 그 결정을 존중하는 게 맞아요. 후회 여부와 상관없이, 다시 다가올지는 그 사람이 정할 일이에요.
      </p>

      <P>
        회피형이 이별 직후 왜 아무렇지 않아 보이는지는 <Link href="/guide/avoidant-after-breakup" className="text-primary underline underline-offset-4">이 글</Link>에서,
        노컨택을 어떻게 하는지는 <Link href="/guide/no-contact" className="text-primary underline underline-offset-4">이 글</Link>에서 더 자세히 볼 수 있어요.
      </P>

      <AnalyzeCta
        title="그 사람은 정말 회피형이었을까요"
        body="후회할지 궁금하기 전에, 그 사람이 정말 회피형이었는지부터 확인해 보세요. 카톡 대화를 올리면 두 사람의 불안·회피 정도와, 다가가고 물러나는 고리가 반복된 장면을 실제 말풍선으로 보여 드려요. 다시 연락해도 괜찮은지도요. 대화는 이 기기 안에서 읽고 서버에 저장하지 않아요."
      />
      <References items={REFS} />
    </ArticleShell>
  );
}
