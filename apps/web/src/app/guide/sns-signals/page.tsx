/**
 * 심리 노트: 스토리를 보고, 프사를 바꾸고 — 이별 후 SNS 신호 읽기.
 * 근거: 이별 뒤 SNS 확인은 괴로움이 클수록, 특히 통보받은 쪽에서 많음(Fox & Tokunaga 2015), 확인을 많이 할수록 회복·성장이 낮은 경향(Marshall 2012, 상관).
 * 쓰지 않는 것: "스토리 보면 아직 좋아한다" 단정.
 */
import type { Metadata } from "next";
import {
  AnalyzeCta, ArticleShell, Finding, H2, Marked, P, Paper, References,
} from "@/components/guide/article";
import { SnsSignalsDoodle } from "@/components/guide/post-doodles";

export const metadata: Metadata = {
  alternates: { canonical: "/guide/sns-signals" },
  openGraph: { type: "article", siteName: "이별노트", locale: "ko_KR", title: "스토리를 보고, 프사를 바꾸고: 이별 후 SNS 신호 읽기", description: "그 사람이 내 스토리를 봐요. 프사를 내렸어요. 보고 있다는 것과 돌아오고 싶다는 것은 달라요.", images: [{ url: "/og/guide-sns-signals.png", width: 1200, height: 630 }] },
  title: "스토리를 보고, 프사를 바꾸고: 이별 후 SNS 신호 읽기 — 이별노트",
  description:
    "헤어진 그 사람이 내 스토리를 봐요. 프사를 내렸어요. 무슨 뜻일까요? 이별 뒤 SNS 확인에 대한 연구와, 신호를 읽을 때 빠지기 쉬운 함정을 정리했어요.",
};

const REFS = [
  "Fox, J., & Tokunaga, R. S. (2015). Romantic partner monitoring after breakups: Attachment, dependence, distress, and post-dissolution online surveillance via social networking sites. Cyberpsychology, Behavior, and Social Networking, 18(9), 491–498.",
  "Marshall, T. C. (2012). Facebook surveillance of former romantic partners: Associations with postbreakup recovery and personal growth. Cyberpsychology, Behavior, and Social Networking, 15(10), 521–526.",
];

export default function SnsSignalsPost() {
  return (
    <ArticleShell slug="sns-signals" kicker="심리 노트 · 이별 후" title="스토리를 보고, 프사를 바꾸고: 이별 후 SNS 신호 읽기">
      <Paper tilt className="mb-4 mt-6">
        <blockquote className="flex flex-col gap-3 font-serif text-[20px] leading-9 md:text-[22px]">
          <p>그 사람이 내 스토리를 봤다는 건, 나를 보고 있다는 뜻이에요.</p>
          <p className="text-secondary-foreground">그런데 보고 있다는 것과 돌아오고 싶다는 것은 달라요.</p>
        </blockquote>
      </Paper>

      <SnsSignalsDoodle />

      <H2>연구로 본 이별 뒤의 SNS 확인</H2>
      <ol className="flex flex-col gap-8">
        <Finding n={1} title="확인하는 건 괴로움 때문이에요" source="Fox & Tokunaga, 2015">
          <p>
            이별을 겪은 18~42세 페이스북 사용자 431명을 조사한 연구에서, 이별 뒤 괴로움이 클수록 헤어진 상대의 SNS를 더 많이 확인했어요.
            특히 <Marked>이별을 통보받은 쪽</Marked>이 그랬고, 관계에 많이 헌신했던 사람일수록 이별 뒤 괴로움이 커서 결국 더 많이 확인하는 흐름이 보였어요.
          </p>
          <p>
            그러니까 누군가 내 SNS를 본다면, 가장 먼저 짐작할 수 있는 건 &lsquo;아직 마음이 정리되지 않았다&rsquo;는 정도예요.
            그게 그리움인지, 궁금함인지, 내가 잘 지내는지 확인하고 싶은 마음인지는 알 수 없어요.
          </p>
        </Finding>
        <Finding n={2} title="자주 확인하는 사람일수록 더 힘들어했어요" source="Marshall, 2012">
          <p>
            헤어진 상대의 SNS를 자주 확인한 사람일수록 그리움과 괴로움이 더 컸고, 이별에서 회복하며 성장하는 정도는 더 낮았어요.
            이건 그 사람에게도, 그 사람의 스토리를 확인하는 나에게도 똑같이 해당돼요.
          </p>
        </Finding>
      </ol>

      <H2>자주 묻는 신호들</H2>
      <div className="flex flex-col divide-y divide-border border-y border-border">
        {[
          ["내 스토리를 봐요", "SNS는 목록 순서대로 넘기다 보게 되기도 해요. 한두 번은 거의 아무 뜻이 없을 수 있어요. 매번 가장 먼저 본다면 신경 쓰고 있다는 정도로 볼 수 있어요."],
          ["프사를 내렸어요, 바꿨어요", "커플 사진을 내리는 건 많은 사람이 이별을 정리하는 방식이에요. 새 사진은 마음을 정리했다는 뜻일 수도, 정리했다고 보여 주고 싶은 마음일 수도 있어요."],
          ["의미심장한 상태 메시지", "나를 향한 말일 수도 있지만, 대부분은 자기 마음을 정리하려고 쓰는 말이에요. 해석하려 할수록 나만 흔들려요."],
          ["팔로우를 끊었어요, 숨겼어요", "더 보면 힘들어서 거리를 두는 경우가 많아요. 연구자들도 이별 뒤 괴로움이 크면 SNS 연결을 잠시 끊어 보라고 권했어요(Fox & Tokunaga, 2015)."],
        ].map(([t, d]) => (
          <div key={t} className="flex flex-col gap-1 py-4">
            <p className="font-serif text-lg leading-7">{t}</p>
            <p className="text-[16px] leading-7 text-secondary-foreground">{d}</p>
          </div>
        ))}
      </div>

      <H2>신호를 읽을 때 빠지기 쉬운 함정</H2>
      <P>
        신호를 찾기 시작하면 매일 확인하게 되고, 확인할수록 모든 게 신호처럼 보여요. 그리고 그 신호에 기대를 걸었다가 무너지기를 반복해요.
        <Marked> SNS는 그 사람이 보여 주고 싶은 모습이지, 그 사람의 마음 전체가 아니에요.</Marked>
      </P>
      <p className="font-hand text-[26px] leading-9 text-primary">신호를 찾는 동안, 회복은 멈춰 있어요.</p>
      <P>
        그 사람의 마음을 더 정확하게 알 수 있는 곳은 SNS가 아니라 두 사람이 실제로 주고받은 대화예요.
        스토리는 지금 보여 주는 모습이지만, 대화에는 그 사람이 어떤 순간에 다가오고 어떤 순간에 물러났는지가 남아 있어요.
      </P>

      <AnalyzeCta
        title="스토리 대신, 우리 대화를 읽어 보세요"
        body="카톡 대화를 올리면 그 사람의 애착 성향과, 대화가 언제부터 어떻게 달라졌는지를 실제 말풍선으로 보여 드려요. 다시 연락해도 괜찮은지도요. 대화는 이 기기 안에서 읽고 서버에 저장하지 않아요."
      />
      <References items={REFS} />
    </ArticleShell>
  );
}
