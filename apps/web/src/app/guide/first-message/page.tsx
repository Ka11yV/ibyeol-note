/**
 * 심리 노트: 다시 연락한다면, 첫 메시지는 어떻게 써야 할까.
 * 근거: 효과적인 사과의 요소 — 책임 인정이 가장 중요, 용서 요청은 가장 덜 중요(Lewicki, Polin & Lount 2016),
 * 압박은 반발(Brehm 1966), 부드러운 시작(Gottman).
 * 원칙: 거절·차단이면 쓰지 않는다. 상대를 조종하는 문구(질투 유발, 죄책감 자극)는 주지 않는다.
 */
import type { Metadata } from "next";
import Link from "next/link";
import {
  AnalyzeCta, ArticleShell, Finding, H2, Marked, P, Paper, References,
} from "@/components/guide/article";
import { FirstMessageDoodle } from "@/components/guide/post-doodles";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  alternates: { canonical: "/guide/first-message" },
  openGraph: { type: "article", siteName: "이별노트", locale: "ko_KR", title: "다시 연락한다면, 첫 메시지는 어떻게 써야 할까", description: "첫 메시지가 다음 대화를 정해요. 사과 연구로 본 첫 메시지의 원칙과 예시.", images: [{ url: "/og/guide-first-message.png", width: 1200, height: 630 }] },
  title: "다시 연락한다면, 첫 메시지는 어떻게 써야 할까 — 이별노트",
  description:
    "헤어진 연인에게 다시 연락하기로 했다면, 첫 메시지가 다음 대화를 정해요. 사과 연구와 관계 연구로 본 첫 메시지의 원칙과 예시를 정리했어요.",
};

const REFS = [
  "Lewicki, R. J., Polin, B., & Lount, R. B., Jr. (2016). An exploration of the structure of effective apologies. Negotiation and Conflict Management Research, 9(2), 177–196.",
  "Brehm, J. W. (1966). A theory of psychological reactance. Academic Press.",
  "Gottman, J. M., & Silver, N. (1999). The seven principles for making marriage work. Crown.",
];

function Bubble({ text, tone }: { text: string; tone: "bad" | "good" }) {
  return (
    <p className={cn(
      "w-fit max-w-[90%] self-end rounded-lg rounded-tr-sm px-3 py-2 text-[15px] leading-6",
      tone === "bad" ? "bg-muted text-muted-foreground line-through decoration-primary/60" : "bg-bubble-me",
    )}>{text}</p>
  );
}

export default function FirstMessagePost() {
  return (
    <ArticleShell slug="first-message" kicker="심리 노트 · 재회" title="다시 연락한다면, 첫 메시지는 어떻게 써야 할까">
      <Paper tilt className="mb-4 mt-6">
        <blockquote className="flex flex-col gap-3 font-serif text-[20px] leading-9 md:text-[22px]">
          <p>첫 메시지의 목적은 다시 만나자고 설득하는 게 아니에요.</p>
          <p className="text-secondary-foreground">다음 대화가 편해지게 만드는 거예요.</p>
        </blockquote>
      </Paper>

      <FirstMessageDoodle />

      <H2>보내기 전에 확인할 것</H2>
      <div className="flex flex-col gap-3 rounded-xl bg-muted/70 p-5 text-[16px] leading-7">
        <p><b className="font-medium">상대가 연락하지 말라고 했거나 차단했다면, 이 글의 메시지는 보내지 않는 게 맞아요.</b> 그때의 연락은 대화가 아니라 침범이 돼요.</p>
        <p>
          그리고 내 쪽의 준비가 됐는지도요. 답이 없어도 하루가 무너지지 않을 것 같은지, 그때 왜 엇갈렸는지 내 말로 설명할 수 있는지.
          준비가 안 됐다면 <Link href="/guide/no-contact" className="text-primary underline underline-offset-4">노컨택</Link>을 조금 더 이어 가는 게 좋아요.
        </p>
      </div>

      <H2>연구가 말해 주는 첫 메시지의 원칙</H2>
      <ol className="flex flex-col gap-8">
        <Finding n={1} title="사과한다면, 책임 인정이 가장 중요해요" source="Lewicki, Polin & Lount, 2016">
          <p>
            755명에게 여러 사과문을 읽고 평가하게 한 연구에서, 가장 효과적인 사과 요소는 <Marked>&ldquo;내 잘못이었어&rdquo;라는 책임 인정</Marked>이었어요.
            두 번째는 어떻게 바로잡을지 말하는 것이었고, &ldquo;용서해 줘&rdquo;라는 요청은 가장 덜 중요했어요.
          </p>
          <p>
            &ldquo;미안해, 다시 생각해 줘&rdquo;보다 &ldquo;그때 내가 대화를 자꾸 미뤘던 게 잘못이었어&rdquo;가 더 마음에 닿아요.
            그리고 용서나 답을 요구하지 않는 게 좋아요.
          </p>
        </Finding>
        <Finding n={2} title="답을 요구하지 않아요" source="Brehm, 1966">
          <p>
            선택을 강요받는다고 느끼면 사람은 반대로 가요. &ldquo;답 줘&rdquo;, &ldquo;한 번만 만나 줘&rdquo;는 상대에게 결정을 떠미는 말이에요.
            답할지 말지, 언제 답할지를 상대에게 맡기는 메시지가 오히려 답을 받을 가능성을 지켜요.
          </p>
        </Finding>
        <Finding n={3} title="부드럽게 시작해요" source="Gottman & Silver, 1999">
          <p>
            가트먼은 대화가 시작되는 방식이 그 대화의 끝을 정한다고 말해요. 탓하는 말로 시작하면 방어가 돌아오고, 내 마음을 담담하게 말하면 상대도 마음을 열 여지가 생겨요.
          </p>
        </Finding>
      </ol>

      <H2>예시로 보면</H2>
      <P>아래는 이해를 돕기 위해 지어낸 예시예요. 그대로 쓰기보다, 두 사람 사이에 실제로 있었던 일에 맞게 바꿔 써야 진심이 전해져요.</P>
      <div className="paper relative flex flex-col gap-3 rounded-[4px] py-6 pl-[calc(var(--margin-x)+16px)] pr-5">
        <span className="text-xs text-muted-foreground">이런 첫 메시지 대신</span>
        <Bubble tone="bad" text="자니? 너무 보고 싶다. 우리 다시 만나면 안 돼? 내가 다 고칠게. 답 좀 해 줘" />
        <span className="pt-2 font-hand text-[22px] leading-none text-primary">짧게, 책임은 구체적으로, 답은 요구하지 않고</span>
        <Bubble tone="good" text="잘 지내? 지난번엔 내가 얘기를 자꾸 미뤘던 것 같아. 그게 많이 서운했을 것 같아서, 미안하다는 말은 하고 싶었어. 답은 안 해도 괜찮아." />
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="flex flex-col gap-2 rounded-xl bg-card p-5 ring-1 ring-border">
          <span className="font-serif text-lg">넣지 않을 것</span>
          <ul className="flex flex-col gap-1.5 text-[15px] leading-7 text-secondary-foreground">
            <li>새벽, 술 마신 뒤의 연락</li>
            <li>재회 요청, 만나자는 요구</li>
            <li>상대 탓, 지난 싸움 다시 따지기</li>
            <li>질투나 죄책감을 자극하는 말</li>
          </ul>
        </div>
        <div className="flex flex-col gap-2 rounded-xl bg-card p-5 ring-1 ring-border">
          <span className="font-serif text-lg">넣을 것</span>
          <ul className="flex flex-col gap-1.5 text-[15px] leading-7 text-secondary-foreground">
            <li>평범한 낮 시간</li>
            <li>내 몫에 대한 구체적인 인정 한 가지</li>
            <li>세 문장 안쪽의 짧은 길이</li>
            <li>답하지 않아도 된다는 여지</li>
          </ul>
        </div>
      </div>
      <p className="font-hand text-[26px] leading-9 text-primary">답이 없다면, 그것도 대답이에요. 두 번 보내지 않아요.</p>

      <H2>무엇을 인정해야 할지 모르겠다면</H2>
      <P>
        첫 메시지에서 가장 어려운 건 &lsquo;내 몫이 무엇이었는지&rsquo;를 구체적으로 아는 거예요. &ldquo;내가 다 잘못했어&rdquo;는 책임 인정이 아니라 대화를 끝내는 말이에요.
        두 사람 사이에서 반복된 장면을 알아야 진짜 내 몫이 보여요.
      </P>

      <AnalyzeCta
        title="그 사람에게 맞는 첫 메시지를 함께 써 볼까요"
        body="카톡 대화를 올리면 두 사람 사이에서 반복된 고리와 내 몫을 찾아, 지금 연락해도 괜찮은지 먼저 판단해 드려요. 괜찮다면 상대의 성향에 맞춘 첫 메시지 초안과 피해야 할 말까지 적어 드려요. 대화는 이 기기 안에서 읽고 서버에 저장하지 않아요."
      />
      <References items={REFS} />
    </ArticleShell>
  );
}
