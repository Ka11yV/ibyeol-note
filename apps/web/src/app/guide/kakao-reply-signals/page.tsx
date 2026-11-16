/**
 * 심리 노트: 읽씹, 늦은 답장, 짧은 답 — 카톡 답장으로 마음을 알 수 있을까.
 * 근거: 답장 속도는 사람마다 기준이 다름(Kalman 외 2006, 이메일·게시판 자료임을 밝힘),
 * 연락 방식이 비슷하다고 느낄수록 만족(Ohadi 외 2018, 상관 연구임을 밝힘).
 * 핵심 주장: 한 번의 늦은 답이 아니라 그 사람의 평소 대비 '변화'와 '흐름'을 봐야 한다. 연구 근거가 적은 주제라 단정하지 않는다.
 */
import type { Metadata } from "next";
import {
  AnalyzeCta, ArticleShell, Finding, H2, Marked, P, Paper, References,
} from "@/components/guide/article";
import { ReplyTrendDoodle } from "@/components/guide/post-doodles";

export const metadata: Metadata = {
  alternates: { canonical: "/guide/kakao-reply-signals" },
  openGraph: { type: "article", siteName: "이별노트", locale: "ko_KR", title: "읽씹, 늦은 답장, 짧은 답: 카톡 답장으로 마음을 알 수 있을까", description: "답장 한 번은 거의 아무것도 말해 주지 않아요. 정말 봐야 할 신호는 몇 주에 걸친 흐름이에요.", images: [{ url: "/og/guide-kakao-reply-signals.png", width: 1200, height: 630 }] },
  title: "읽씹, 늦은 답장, 짧은 답: 카톡 답장으로 마음을 알 수 있을까 — 이별노트",
  description:
    "답장 속도와 길이로 상대의 마음을 읽을 수 있을까요. 연구가 말해 주는 것과 말해 주지 않는 것, 그리고 정말 봐야 할 신호를 정리했어요.",
};

const MEANINGLESS = [
  ["한 번의 읽씹", "회의, 운전, 잠, 답을 고민하는 중. 한 번은 거의 아무것도 말해 주지 않아요."],
  ["원래 짧은 사람의 짧은 답", "평소에도 \"ㅇㅇ\", \"ㅋㅋ\"로 답하던 사람이라면 그게 그 사람의 말투예요."],
  ["원래 느린 사람의 느린 답", "답장 속도는 사람마다 기준이 달라요. 나보다 느린 게 아니라 원래 그 속도일 수 있어요."],
];

const MEANINGFUL = [
  ["평소보다 달라졌어요", "늘 바로 답하던 사람이 몇 주째 반나절 뒤에 답한다면, 한 번이 아니라 기준이 바뀐 거예요."],
  ["먼저 말을 거는 쪽이 한쪽으로 기울었어요", "예전엔 번갈아 먼저 연락했는데 지금은 거의 나만 먼저라면, 대화의 균형이 바뀐 거예요."],
  ["질문이 사라졌어요", "답은 하지만 되묻지 않아요. \"너는?\"이 없어지면 대화를 이어 가려는 마음이 줄었을 수 있어요."],
  ["긴 말에 짧게 답해요", "내가 마음을 길게 쓴 말에 한 줄로 답하는 일이 반복된다면, 그 주제가 부담스럽다는 신호일 수 있어요."],
];

const REFS = [
  "Kalman, Y. M., Ravid, G., Raban, D. R., & Rafaeli, S. (2006). Pauses and response latencies: A chronemic analysis of asynchronous CMC. Journal of Computer-Mediated Communication, 12(1), 1–23.",
  "Ohadi, J., Brown, B., Trub, L., & Rosenthal, L. (2018). I just text to say I love you: Partner similarity in texting and relationship satisfaction. Computers in Human Behavior, 78, 126–132.",
];

export default function ReplySignalsPost() {
  return (
    <ArticleShell slug="kakao-reply-signals" kicker="심리 노트 · 카톡" title="읽씹, 늦은 답장, 짧은 답: 카톡 답장으로 마음을 알 수 있을까">
      <Paper tilt className="mb-4 mt-6">
        <blockquote className="flex flex-col gap-3 font-serif text-[20px] leading-9 md:text-[22px]">
          <p>답장 한 번은 거의 아무것도 말해 주지 않아요.</p>
          <p className="text-secondary-foreground">말해 주는 건, 몇 주에 걸쳐 바뀐 흐름이에요.</p>
        </blockquote>
      </Paper>

      <ReplyTrendDoodle />

      <P>
        숫자 1이 사라졌는데 답이 없어요. 어제는 길게 답하던 사람이 오늘은 &ldquo;ㅇㅇ&rdquo;이에요.
        이럴 때 우리는 답장 하나로 마음 전체를 읽으려고 해요. 연구는 여기에 대해 생각보다 조심스러운 답을 줘요.
      </P>

      <H2>연구가 말해 주는 것</H2>
      <ol className="flex flex-col gap-8">
        <Finding n={1} title="답장 속도는 사람마다 기준이 달라요" source="Kalman 외, 2006">
          <p>
            15만 건이 넘는 온라인 답장을 분석한 연구에서, 대부분의 답장은 <Marked>그 사람의 평소 답장 시간 안에</Marked> 왔고,
            평소보다 훨씬 늦은 답장은 드물었어요. 이 패턴은 사람과 상황이 달라도 비슷했어요.
          </p>
          <p>
            이 연구는 연인 사이가 아니라 이메일과 게시판 답장을 본 연구예요. 그래도 하나는 분명히 알려 줘요.
            답장이 빠른지 느린지는 나의 기준이 아니라 <b className="font-medium text-foreground">그 사람의 평소</b>와 비교해야 한다는 거예요.
          </p>
        </Finding>
        <Finding n={2} title="연락 방식이 비슷하다고 느낄수록 만족해요" source="Ohadi 외, 2018">
          <p>
            연애 중인 18~29세 약 200명을 조사한 연구에서, 연락을 먼저 하고 안부를 묻는 빈도가 서로 비슷하다고 느낄수록 관계 만족이 높았어요.
            답장 속도 하나보다, 두 사람의 리듬이 맞는지도 함께 볼 만하다는 뜻이에요.
          </p>
          <p className="text-[15px] leading-7 text-muted-foreground">
            한 시점에 조사한 연구라 무엇이 원인인지는 알 수 없어요. 만족해서 비슷하게 느끼는 것일 수도 있어요.
          </p>
        </Finding>
      </ol>

      <H2>별 뜻 없을 가능성이 큰 것</H2>
      <div className="flex flex-col divide-y divide-border border-y border-border">
        {MEANINGLESS.map(([t, d]) => (
          <div key={t} className="flex flex-col gap-1 py-4">
            <p className="font-serif text-lg leading-7">{t}</p>
            <p className="text-[16px] leading-7 text-secondary-foreground">{d}</p>
          </div>
        ))}
      </div>

      <H2>눈여겨볼 만한 것</H2>
      <P>하나하나는 확실한 증거가 아니에요. 다만 여러 개가 몇 주에 걸쳐 같이 나타난다면, 대화의 흐름이 바뀌었다는 뜻일 수 있어요.</P>
      <Paper className="my-2">
        <ol className="flex flex-col gap-5">
          {MEANINGFUL.map(([t, d], i) => (
            <li key={t} className="flex gap-3">
              <span className="font-hand text-[26px] leading-8 text-primary">{i + 1}</span>
              <span className="flex flex-col gap-1">
                <span className="text-[17px] font-medium leading-8">{t}</span>
                <span className="text-[16px] leading-7 text-secondary-foreground">{d}</span>
              </span>
            </li>
          ))}
        </ol>
      </Paper>
      <p className="font-hand text-[26px] leading-9 text-primary">한 장면이 아니라, 흐름을 보세요.</p>

      <H2>답장을 기다리며 하지 말아야 할 것</H2>
      <P>
        답이 없을 때 연달아 보내는 메시지, &ldquo;왜 읽고 답 안 해?&rdquo; 같은 확인은 상대를 더 멀어지게 하기 쉬워요.
        특히 거리를 두는 성향의 사람에게는 압박으로 느껴져요. 기다리는 동안 불안이 크다면, 그 불안이 어디서 오는지 먼저 보는 게 도움이 돼요.
      </P>

      <H2>기억보다 기록이 정확해요</H2>
      <P>
        &ldquo;요즘 답이 느려진 것 같아&rdquo;는 느낌일 뿐이에요. 불안할 때는 늦은 답만 기억에 남고, 빨랐던 답은 잊혀요.
        <Marked> 실제로 언제부터, 얼마나 달라졌는지는 대화 기록에 그대로 남아 있어요.</Marked>
      </P>

      <AnalyzeCta
        title="우리 대화에서 답장은 언제부터 달라졌을까요"
        body="카톡 대화를 올리면 두 사람의 평소 답장 시간, 먼저 연락한 비율, 질문의 변화를 달마다 계산해 보여 드려요. 숫자는 AI 없이 대화 기록만으로 계산하고, 그 변화가 무엇을 뜻할 수 있는지는 상세 리포트에서 실제 말풍선과 함께 적어 드려요. 대화는 이 기기 안에서 읽고 서버에 저장하지 않아요."
      />
      <References items={REFS} />
    </ArticleShell>
  );
}
