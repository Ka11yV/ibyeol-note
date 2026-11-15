/**
 * 심리 노트: 헤어진 연인에게 연락이 왔어요, 무슨 마음일까.
 * 근거: 전 연인과 연락을 이어 가는 동기는 여러 가지(Mogilski & Welling 2017), 반발(Brehm 1966), 부드러운 시작(Gottman).
 * 쓰지 않는 것: "연락 = 재회 신호" 단정.
 */
import type { Metadata } from "next";
import Link from "next/link";
import {
  AnalyzeCta, ArticleShell, Finding, H2, Marked, P, Paper, References,
} from "@/components/guide/article";
import { ExReachedOutDoodle } from "@/components/guide/post-doodles";

export const metadata: Metadata = {
  alternates: { canonical: "/guide/ex-reached-out" },
  openGraph: { type: "article", siteName: "이별노트", locale: "ko_KR", title: "헤어진 연인에게 연락이 왔어요, 무슨 마음일까", description: "\"잘 지내?\" 한 줄, 새벽의 전화. 연락하는 이유는 하나가 아니에요. 답하기 전에 확인할 것과 답하는 법.", images: [{ url: "/og/guide-ex-reached-out.png", width: 1200, height: 630 }] },
  title: "헤어진 연인에게 연락이 왔어요, 무슨 마음일까 — 이별노트",
  description:
    "\"잘 지내?\" 한 줄, 새벽의 전화. 헤어진 연인이 연락하는 이유는 하나가 아니에요. 연구로 본 연락의 동기와, 답하기 전에 확인할 것, 답하는 법을 정리했어요.",
};

const REFS = [
  "Mogilski, J. K., & Welling, L. L. M. (2017). Staying friends with an ex: Sex and dark personality traits predict motivations for post-relationship friendship. Personality and Individual Differences, 115, 114–119.",
  "Brehm, J. W. (1966). A theory of psychological reactance. Academic Press.",
  "Gottman, J. M., & Silver, N. (1999). The seven principles for making marriage work. Crown.",
];

export default function ExReachedOutPost() {
  return (
    <ArticleShell slug="ex-reached-out" kicker="심리 노트 · 상대의 마음" title="헤어진 연인에게 연락이 왔어요, 무슨 마음일까">
      <Paper tilt className="mb-4 mt-6">
        <blockquote className="flex flex-col gap-3 font-serif text-[20px] leading-9 md:text-[22px]">
          <p>연락이 왔다는 건, 그 사람이 나를 떠올렸다는 뜻이에요.</p>
          <p className="text-secondary-foreground">왜 떠올렸는지는, 메시지 한 줄로는 알 수 없어요.</p>
        </blockquote>
      </Paper>

      <ExReachedOutDoodle />

      <H2>사람들이 전 연인에게 연락하는 이유</H2>
      <ol className="flex flex-col gap-8">
        <Finding n={1} title="이유는 하나가 아니에요" source="Mogilski & Welling, 2017">
          <p>
            헤어진 뒤에도 연락을 이어 가는 이유를 조사한 연구에서, 사람들은 일곱 갈래의 이유를 댔어요.
            가장 중요하게 꼽힌 건 <Marked>믿을 수 있는 사람이었고 정이 남아 있어서</Marked>였어요.
            그 밖에 아직 남은 연애 감정, 실용적인 이유(물건, 같은 모임), 성적인 이유도 있었어요.
          </p>
          <p>
            같은 &ldquo;잘 지내?&rdquo;라도 그리움일 수도, 외로움일 수도, 정리하지 못한 일일 수도 있다는 뜻이에요.
          </p>
        </Finding>
      </ol>

      <H2>연락의 모양으로 짐작해 볼 수 있는 것</H2>
      <P>하나만으로 단정할 수는 없어요. 다만 아래를 같이 보면 그 연락의 무게를 가늠해 볼 수 있어요.</P>
      <div className="flex flex-col divide-y divide-border border-y border-border">
        {[
          ["언제 왔나요", "새벽이나 술자리 뒤의 연락은 그 순간의 외로움일 가능성이 커요. 평범한 낮 시간의 연락은 조금 더 생각하고 보낸 말일 수 있어요."],
          ["무엇을 물었나요", "\"잘 지내?\"는 문을 살짝 여는 말이에요. 물건이나 일 이야기만 한다면 실용적인 연락일 수 있어요. 지난 관계를 꺼낸다면 마음이 남아 있을 수 있어요."],
          ["대화를 이어 가려 하나요", "답을 했을 때 되묻고, 이야기를 이어 가려 하나요? 한두 마디로 끝난다면 확인하고 싶었던 것뿐일 수 있어요."],
          ["반복되나요", "한 번의 연락보다, 비슷한 연락이 시간을 두고 반복되는지가 더 많은 걸 말해 줘요."],
        ].map(([t, d]) => (
          <div key={t} className="flex flex-col gap-1 py-4">
            <p className="font-serif text-lg leading-7">{t}</p>
            <p className="text-[16px] leading-7 text-secondary-foreground">{d}</p>
          </div>
        ))}
      </div>

      <H2>답하기 전에, 나에게 먼저 물어볼 것</H2>
      <Paper className="my-2">
        <ol className="flex flex-col gap-4">
          {[
            "나는 이 사람과 무엇을 원하나요? 다시 만나는 것, 친구, 아니면 정리",
            "답장 하나에 오늘 하루가 흔들릴 만큼 아직 마음이 뜨거운가요?",
            "답이 다시 끊겨도 괜찮을 수 있나요?",
          ].map((q, i) => (
            <li key={q} className="flex gap-3 text-[17px] leading-8">
              <span className="font-hand text-[26px] leading-8 text-primary">{i + 1}</span><span>{q}</span>
            </li>
          ))}
        </ol>
      </Paper>

      <H2>답한다면, 이렇게</H2>
      <P>
        반가운 마음에 그동안 쌓인 이야기를 한 번에 꺼내고 싶어져요. 하지만 첫 답장은 <Marked>짧고, 가볍고, 상대가 이어 가고 싶으면 이어 갈 수 있는 말</Marked>이 좋아요.
      </P>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="flex flex-col gap-2 rounded-xl bg-card p-5 ring-1 ring-border">
          <span className="font-serif text-lg">피하면 좋은 답</span>
          <p className="text-[15px] leading-7 text-secondary-foreground">&ldquo;왜 이제 연락해?&rdquo; &ldquo;우리 다시 만나는 거야?&rdquo; 지난 일을 따지는 장문</p>
        </div>
        <div className="flex flex-col gap-2 rounded-xl bg-card p-5 ring-1 ring-border">
          <span className="font-serif text-lg">도움이 되는 답</span>
          <p className="text-[15px] leading-7 text-secondary-foreground">&ldquo;응 잘 지내, 너는?&rdquo;처럼 짧게 답하고, 대화의 속도는 상대에게 맡기기</p>
        </div>
      </div>
      <P>
        서두르면 상대는 압박을 느끼고 물러나요(Brehm, 1966). 지난 관계 이야기는 대화가 몇 번 편안하게 오간 뒤, 탓하지 않는 말로 꺼내는 게 좋아요.
      </P>
      <p className="font-hand text-[26px] leading-9 text-primary">첫 답장의 목적은 다음 대화가 편해지는 거예요.</p>

      <P>
        다시 대화가 이어져서 내가 먼저 말을 꺼내야 한다면, <Link href="/guide/first-message" className="text-primary underline underline-offset-4">첫 메시지를 쓰는 법</Link>도 참고해 주세요.
      </P>

      <AnalyzeCta
        title="그 사람의 연락, 우리 대화의 흐름에서 보면"
        body="연락 한 통의 의미는 두 사람이 어떻게 지내 왔는지에 따라 달라요. 카톡 대화를 올리면 두 사람의 애착 성향과 반복된 고리를 찾아, 지금 이 연락에 어떻게 답하면 좋을지 함께 적어 드려요. 대화는 이 기기 안에서 읽고 서버에 저장하지 않아요."
      />
      <References items={REFS} />
    </ArticleShell>
  );
}
