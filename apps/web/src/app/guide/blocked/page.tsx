/**
 * 심리 노트: 상대가 차단했어요, 무슨 마음일까요.
 * 근거: 괴로움이 크면 연결을 끊는 게 회복에 도움(Fox & Tokunaga 2015 권고, Marshall 2012),
 * 원치 않는 접근에 대한 대처로 피하기·차단(Cupach & Spitzberg 2000), 거절한 쪽은 지속적 접근을 부담으로 느낌(Baumeister 외 1993),
 * 관계를 끊는 이유에 '안전'이 있음(LeFebvre 외 2019). 스토킹처벌법: 상대 의사에 반한 반복 연락은 처벌 대상.
 * 원칙: 우회 연락 방법을 절대 알려 주지 않는다. 차단은 존중해야 할 결정으로 쓴다.
 */
import type { Metadata } from "next";
import Link from "next/link";
import {
  AnalyzeCta, ArticleShell, Finding, H2, Marked, P, Paper, References,
} from "@/components/guide/article";
import { BlockedDoodle } from "@/components/guide/post-doodles";

export const metadata: Metadata = {
  alternates: { canonical: "/guide/blocked" },
  openGraph: { type: "article", siteName: "이별노트", locale: "ko_KR", title: "상대가 차단했어요, 무슨 마음일까요", description: "미워서일까요, 힘들어서일까요. 차단하는 마음과, 차단당했을 때 해야 할 것과 하지 말아야 할 것.", images: [{ url: "/og/guide-blocked.png", width: 1200, height: 630 }] },
  title: "상대가 차단했어요, 무슨 마음일까요 — 이별노트",
  description:
    "헤어진 그 사람이 나를 차단했어요. 미워서일까요, 힘들어서일까요? 차단하는 마음에 대한 연구와, 차단당했을 때 해야 할 것과 하지 말아야 할 것을 정리했어요.",
};

const REFS = [
  "Fox, J., & Tokunaga, R. S. (2015). Romantic partner monitoring after breakups: Attachment, dependence, distress, and post-dissolution online surveillance via social networking sites. Cyberpsychology, Behavior, and Social Networking, 18(9), 491–498.",
  "Marshall, T. C. (2012). Facebook surveillance of former romantic partners: Associations with postbreakup recovery and personal growth. Cyberpsychology, Behavior, and Social Networking, 15(10), 521–526.",
  "Cupach, W. R., & Spitzberg, B. H. (2000). Obsessive relational intrusion: Incidence, perceived severity, and coping. Violence and Victims, 15(4), 357–372.",
  "Baumeister, R. F., Wotman, S. R., & Stillwell, A. M. (1993). Unrequited love: On heartbreak, anger, guilt, scriptlessness, and humiliation. Journal of Personality and Social Psychology, 64(3), 377–394.",
  "LeFebvre, L. E., Allen, M., Rasner, R. D., Garstad, S., Wilms, A., & Parrish, C. (2019). Ghosting in emerging adults' romantic relationships: The digital dissolution disappearance strategy. Imagination, Cognition and Personality, 39(2), 125–150.",
  "스토킹범죄의 처벌 등에 관한 법률 (국가법령정보센터)",
];

export default function BlockedPost() {
  return (
    <ArticleShell slug="blocked" kicker="심리 노트 · 상대의 마음" title="상대가 차단했어요, 무슨 마음일까요">
      <Paper tilt className="mb-4 mt-6">
        <blockquote className="flex flex-col gap-3 font-serif text-[20px] leading-9 md:text-[22px]">
          <p>차단은 미움의 표시라기보다, 더는 흔들리지 않겠다는 표시인 경우가 많아요.</p>
          <p className="text-secondary-foreground">그리고 어떤 마음이든, 그 결정은 그 사람의 것이에요.</p>
        </blockquote>
      </Paper>

      <BlockedDoodle />

      <P>
        메시지 옆의 숫자가 사라지지 않아요. 프로필이 보이지 않아요. 차단당했다는 걸 알게 된 순간은 이별만큼, 어쩌면 그보다 더 아파요.
        &ldquo;내가 그렇게 싫었나&rdquo; 싶죠. 차단하는 사람의 마음은 생각보다 여러 가지예요.
      </P>

      <H2>사람들이 차단하는 이유</H2>
      <ol className="flex flex-col gap-8">
        <Finding n={1} title="보면 아파서, 스스로를 지키려고" source="Fox & Tokunaga, 2015 · Marshall, 2012">
          <p>
            헤어진 상대의 SNS를 자주 확인하는 사람일수록 괴로움이 크고 회복과 성장이 더디다는 연구가 있어요.
            그래서 연구자들은 이별 뒤 괴로움이 크다면 상대와의 연결을 잠시 혹은 완전히 끊어 보라고 권했어요.
            <Marked> 많은 차단은 상대를 벌주는 게 아니라, 자기 회복을 위한 선택</Marked>이에요.
          </p>
        </Finding>
        <Finding n={2} title="계속 오는 연락이 부담스러워서" source="Baumeister 외, 1993 · Cupach & Spitzberg, 2000">
          <p>
            관계를 끝낸 쪽은 상대를 아프게 한 데 죄책감을 느끼면서도, 상대가 계속 다가오는 걸 부담스럽게 느꼈어요.
            원치 않는 연락이 반복될 때 사람들이 쓰는 대처 중 하나가 피하고 차단하는 거예요.
            이별 뒤 연락이 많았다면, 차단은 그 연락을 멈추는 가장 확실한 방법이었을 수 있어요.
          </p>
        </Finding>
        <Finding n={3} title="안전하지 않다고 느껴서" source="LeFebvre 외, 2019">
          <p>
            연락을 끊고 관계를 정리하는 방식에 대한 연구에서, 사람들이 대화 없이 관계를 끊는 이유 중 하나는 &lsquo;안전&rsquo;이었어요.
            관계를 끝내는 대화 자체가 위험하거나 감당하기 어렵다고 느낄 때요.
          </p>
        </Finding>
      </ol>
      <p className="font-hand text-[26px] leading-9 text-primary">차단은 &ldquo;지금은 연락하지 말아 줘&rdquo;를 가장 분명하게 말하는 방법이에요.</p>

      <H2>차단당했을 때 하지 말아야 할 것</H2>
      <div className="flex flex-col gap-3 rounded-xl bg-muted/70 p-5 text-[16px] leading-7">
        <p>
          <b className="font-medium">다른 번호, 새 계정, 지인, 다른 앱으로 연락하는 것.</b> 차단을 우회하는 연락은 그 사람이 분명히 거절한 연락을 계속하는 일이에요.
        </p>
        <p>
          상대가 원하지 않는데 전화, 문자, 메신저, SNS로 반복해서 연락하면 <b className="font-medium">스토킹처벌법상 처벌 대상</b>이 될 수 있어요.
          실제 통화가 되지 않고 부재중 전화만 남긴 경우도 스토킹 행위로 본 대법원 판결이 있어요.
        </p>
        <p>집이나 직장에 찾아가는 것, 그 사람의 가족이나 새 연인에게 연락하는 것도 마찬가지예요.</p>
      </div>
      <P>
        그리고 무엇보다, 우회한 연락은 그 사람의 기억 속에서 나를 &lsquo;그리운 사람&rsquo;이 아니라 &lsquo;피하고 싶은 사람&rsquo;으로 만들어요.
        <Marked> 차단을 존중하는 것이, 그 사람이 나를 기억하는 방식을 지키는 유일한 방법이에요.</Marked>
      </P>

      <H2>차단당했을 때 할 수 있는 것</H2>
      <ol className="flex flex-col gap-6">
        {[
          ["내 쪽에서도 확인을 멈추기", "차단됐는지 계속 확인하고, 다른 경로로 그 사람의 소식을 찾는 일을 멈춰요. 자주 확인할수록 더 힘들어지는 건 나도 마찬가지예요."],
          ["하고 싶은 말은 보내지 않는 편지로", "전하지 못한 말은 메모장이나 종이에 끝까지 써요. 그 말이 꼭 상대에게 닿아야만 의미가 있는 건 아니에요."],
          ["왜 이렇게까지 됐는지 이해하기", "차단은 마지막 장면일 뿐, 그 전에 두 사람 사이에 쌓인 흐름이 있어요. 그걸 이해하는 건 그 사람에게 연락하지 않고도 할 수 있는, 나를 위한 일이에요."],
        ].map(([t, d], i) => (
          <li key={t} className="grid grid-cols-[28px_1fr] gap-x-3 gap-y-1">
            <span className="font-serif text-2xl leading-8 tabular-nums text-primary">{i + 1}</span>
            <h3 className="font-serif text-xl leading-8">{t}</h3>
            <p className="col-start-2 text-[17px] leading-8 text-secondary-foreground">{d}</p>
          </li>
        ))}
      </ol>
      <P>
        시간이 지나 그 사람이 마음을 바꾼다면, 차단을 푸는 것도 그 사람이 할 일이에요. 그 사이에 나는 <Link href="/guide/no-contact" className="text-primary underline underline-offset-4">노컨택</Link> 기간처럼 나를 회복하는 데 시간을 써요.
      </P>

      <AnalyzeCta
        title="우리 사이에 무슨 일이 있었는지, 연락하지 않고 알아보세요"
        body="카톡 대화를 올리면 두 사람이 어디서 자꾸 엇갈렸는지, 그 사람이 언제부터 멀어지기 시작했는지 실제 말풍선으로 보여 드려요. 차단된 상황이라면 연락 방법은 알려 드리지 않고, 대신 이 이별을 이해하고 정리하는 데 집중해서 적어 드려요. 대화는 이 기기 안에서 읽고 서버에 저장하지 않아요."
      />
      <References items={REFS} />
    </ArticleShell>
  );
}
