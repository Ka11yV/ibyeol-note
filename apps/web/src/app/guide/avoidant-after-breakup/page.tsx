/**
 * 심리 노트: 회피형은 왜 이별 후 아무렇지 않아 보일까.
 * - 쓰는 것: 회피 애착의 비활성화 전략, 이별 반응(Davis 2003), 억제가 무너지는 조건(Mikulincer 2004),
 *   요구-철회, 관계마다 다른 애착(Fraley 2011).
 * - 쓰지 않는 것: "회피형은 결국 돌아온다", 회피형 공략법, 확인되지 않은 수치.
 */
import type { Metadata } from "next";
import { X, Check } from "lucide-react";
import {
  AnalyzeCta, ArticleShell, Finding, H2, Marked, P, Paper, References,
} from "@/components/guide/article";
import { AttachmentPie } from "@/components/guide/doodles";

export const metadata: Metadata = {
  alternates: { canonical: "/guide/avoidant-after-breakup" },
  openGraph: { type: "article", siteName: "이별노트", locale: "ko_KR", title: "회피형은 왜 이별 후 아무렇지 않아 보일까", description: "헤어진 뒤 너무 멀쩡해 보이는 그 사람. 마음을 꺼 두는 회피 애착과, 매달릴수록 멀어지는 이유.", images: [{ url: "/og/guide-avoidant-after-breakup.png", width: 1200, height: 630 }] },
  title: "회피형은 왜 이별 후 아무렇지 않아 보일까 — 이별노트",
  description:
    "헤어진 뒤 너무 멀쩡해 보이는 회피형 상대. 정말 괜찮은 걸까요? 회피 애착의 '마음 꺼 두기' 전략과, 매달릴수록 멀어지는 이유를 연구로 정리했어요.",
};

const DONT = [
  "마음을 쏟아 낸 장문의 메시지",
  "\"왜 답이 없어?\" 같은 답 재촉",
  "\"우리 무슨 사이야?\"처럼 관계를 바로 정하자는 요구",
  "지인을 통해 마음을 전하거나 소식을 묻기",
];

const DO = [
  "짧고, 답하지 않아도 괜찮은 말",
  "결정을 상대에게 맡기는 말 (\"편할 때 얘기해 줘\")",
  "감정보다 사실, 과거보다 지금에 대한 이야기",
  "답이 없으면 더 보내지 않기",
];

const REFS = [
  "Hazan, C., & Shaver, P. (1987). Romantic love conceptualized as an attachment process. Journal of Personality and Social Psychology, 52(3), 511–524.",
  "Brennan, K. A., Clark, C. L., & Shaver, P. R. (1998). Self-report measurement of adult attachment: An integrative overview. In J. A. Simpson & W. S. Rholes (Eds.), Attachment theory and close relationships (pp. 46–76). Guilford Press.",
  "Davis, D., Shaver, P. R., & Vernon, M. L. (2003). Physical, emotional, and behavioral reactions to breaking up: The roles of gender, age, emotional involvement, and attachment style. Personality and Social Psychology Bulletin, 29(7), 871–884.",
  "Mikulincer, M., Dolev, T., & Shaver, P. R. (2004). Attachment-related strategies during thought suppression: Ironic rebounds and vulnerable self-representations. Journal of Personality and Social Psychology, 87(6), 940–956.",
  "Mikulincer, M., & Shaver, P. R. (2007). Attachment in adulthood: Structure, dynamics, and change. Guilford Press.",
  "Christensen, A., & Heavey, C. L. (1990). Gender and social structure in the demand/withdraw pattern of marital conflict. Journal of Personality and Social Psychology, 59(1), 73–81.",
  "Fraley, R. C., Heffernan, M. E., Vicary, A. M., & Brumbaugh, C. C. (2011). The Experiences in Close Relationships—Relationship Structures questionnaire: A method for assessing attachment orientations across relationships. Psychological Assessment, 23(3), 615–625.",
];

export default function AvoidantPost() {
  return (
    <ArticleShell slug="avoidant-after-breakup" kicker="심리 노트 · 애착" title="회피형은 왜 이별 후 아무렇지 않아 보일까">
      <Paper tilt className="mb-4 mt-6">
        <blockquote className="flex flex-col gap-3 font-serif text-[20px] leading-9 md:text-[22px]">
          <p>회피형이 아무렇지 않아 보이는 건, 아무렇지 않아서가 아닐 수 있어요.</p>
          <p className="text-secondary-foreground">마음을 꺼 두는 데 익숙할 뿐이에요.</p>
        </blockquote>
      </Paper>

      <P>
        나는 하루 종일 휴대폰만 보는데, 그 사람은 프로필 사진도 그대로고 친구들과 잘 지내는 것 같아요.
        &ldquo;나만 진심이었나&rdquo; 싶은 마음이 들죠. 그런데 이 장면은 애착 연구에서 꽤 잘 설명되는 모습이에요.
      </P>

      <H2>회피형 애착이란</H2>
      <P>
        연인 관계도 어린 시절 부모와의 관계처럼 &lsquo;애착&rsquo;의 방식으로 움직인다는 연구가 1980년대부터 이어져 왔어요(Hazan &amp; Shaver, 1987).
        지금 연구자들은 애착을 두 가지 축으로 봐요. 버림받을까 걱정하는 정도(불안)와, 가까워지면 불편한 정도(회피)예요(Brennan 외, 1998).
      </P>
      <P>
        회피가 높은 사람은 사랑이 없는 게 아니에요. <Marked>가까워질수록 불편해지고, 그래서 거리를 두며 스스로를 지키는 방식</Marked>에 익숙한 거예요.
        연구자들은 이걸 감정을 꺼서 관계의 위협을 다루는 &lsquo;비활성화 전략&rsquo;이라고 불러요(Mikulincer &amp; Shaver, 2007).
      </P>

      <div className="my-2 rounded-2xl bg-card p-4 ring-1 ring-border sm:p-6"><AttachmentPie /></div>

      <H2>연구로 본 회피형의 이별</H2>
      <ol className="flex flex-col gap-8">
        <Finding n={1} title="덜 힘들다고 말하고, 혼자 해결해요" source="Davis 외, 2003">
          <p>
            인터넷 응답자 5,000여 명의 이별 경험을 조사한 연구에서, 회피 성향이 높을수록 이별 뒤의 괴로움과 상대를 다시 찾으려는 행동을 약간 덜 보고했어요.
            대신 혼자 견디고, 생각하지 않으려 애쓰는 대처와는 뚜렷하게 이어져 있었어요.
          </p>
        </Finding>
        <Finding n={2} title="꺼 둔 마음은, 지치면 새어 나와요" source="Mikulincer, Dolev & Shaver, 2004">
          <p>
            이별 생각을 억누르라고 한 실험에서, 회피 성향의 사람들은 평소에는 이별 생각을 잘 밀어냈어요.
            그런데 머리를 많이 써야 하는 과제를 동시에 하게 하자 억눌렀던 이별 생각이 다시 올라왔고, 자신을 부정적으로 보는 생각도 함께 커졌어요.
          </p>
          <p>
            연구자들은 이걸 회피형의 &lsquo;숨은 취약함&rsquo;이라고 불렀어요. <Marked>괜찮아 보이는 건 감정이 없어서가 아니라, 꺼 두는 장치가 잘 돌아가고 있어서</Marked>일 수 있어요.
          </p>
        </Finding>
      </ol>
      <div className="rounded-xl bg-muted/70 p-5 text-[16px] leading-7">
        다만 하나는 분명히 할게요. 마음이 남아 있을 수 있다는 것과, 그 사람이 돌아온다는 것은 다른 이야기예요.
        꺼 둔 마음을 다시 켤지는 그 사람이 정해요.
      </div>

      <H2>매달릴수록 더 멀어지는 이유</H2>
      <P>
        회피형에게 감정이 쏟아지는 연락은 &lsquo;가까워지라는 압박&rsquo;으로 느껴져요. 그러면 꺼 두는 장치가 더 세게 돌아가요.
        부부 갈등 연구에서 확인된 &lsquo;요구-철회&rsquo; 패턴, 즉 한쪽이 변화를 요구하며 다가갈수록 다른 쪽은 방어하거나 입을 닫으며 물러나는 모습이 있어요(Christensen &amp; Heavey, 1990).
        이별 뒤의 잦은 연락도 같은 고리를 만들 수 있어요.
      </P>
      <p className="font-hand text-[26px] leading-9 text-primary">
        회피형에게 가장 크게 들리는 말은, 하지 않은 말이에요.
      </p>

      <H2>불안형과 회피형, 서로를 아프게 하는 고리</H2>
      <P>
        연락이 뜸해지면 불안한 쪽은 확인하려 다가가고, 회피하는 쪽은 그 다가옴이 부담스러워 더 물러나요.
        물러나는 모습에 불안은 더 커지고, 커진 불안은 더 큰 요구가 돼요. 둘 다 관계를 지키려고 한 행동인데, 서로에게는 가장 아픈 행동이 되는 거예요.
      </P>
      <Paper className="my-4">
        <ol className="flex flex-col gap-1 font-hand text-[24px] leading-9 text-primary">
          <li>1. 연락이 뜸해짐</li>
          <li>2. 불안한 쪽이 확인하려 다가감</li>
          <li>3. 회피하는 쪽이 부담을 느끼고 물러남</li>
          <li>4. 불안이 더 커지고, 요구가 더 커짐</li>
          <li className="text-foreground/70">그리고 다시 1번으로</li>
        </ol>
      </Paper>
      <P>
        이 고리는 누구 한 사람의 잘못이 아니라 두 사람의 방식이 맞물린 결과예요. 그래서 고리를 알아보는 게 다시 대화할 때 같은 장면을 피하는 첫걸음이에요.
      </P>

      <H2>그 사람, 정말 회피형일까요</H2>
      <P>
        사람은 관계마다 다른 애착을 보일 수 있어요. 친구에게는 편안한 사람이 연인에게는 거리를 두기도 해요(Fraley 외, 2011).
        또 일이 몰리거나 지친 시기에는 누구나 회피형처럼 보일 수 있어요.
      </P>
      <P>
        커뮤니티에서 &lsquo;회피형 특징&rsquo; 목록을 보고 판단하기보다, <Marked>두 사람이 실제로 주고받은 대화에서 어떤 패턴이 반복됐는지</Marked> 보는 게 더 정확해요.
        답이 느려지는 때, 대화를 먼저 끝내는 쪽, 서운하다는 말 뒤에 오는 반응 같은 것들이요.
      </P>

      <H2>다시 대화하게 된다면</H2>
      <P>
        상대가 연락을 거부하지 않았고, 시간이 지나 다시 대화하게 된다면 이것만 기억해 주세요. 상대의 방식을 존중하는 말이 가장 오래 남아요.
      </P>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="flex flex-col gap-3 rounded-xl bg-card p-5 ring-1 ring-border">
          <span className="font-serif text-lg">피하면 좋은 것</span>
          <ul className="flex flex-col gap-2">
            {DONT.map((t) => (
              <li key={t} className="flex gap-2 text-[15px] leading-7 text-secondary-foreground">
                <X className="mt-1.5 size-4 shrink-0 text-muted-foreground" strokeWidth={1.5} aria-hidden />{t}
              </li>
            ))}
          </ul>
        </div>
        <div className="flex flex-col gap-3 rounded-xl bg-card p-5 ring-1 ring-border">
          <span className="font-serif text-lg">도움이 되는 것</span>
          <ul className="flex flex-col gap-2">
            {DO.map((t) => (
              <li key={t} className="flex gap-2 text-[15px] leading-7 text-secondary-foreground">
                <Check className="mt-1.5 size-4 shrink-0 text-primary" strokeWidth={1.5} aria-hidden />{t}
              </li>
            ))}
          </ul>
        </div>
      </div>
      <p className="text-[15px] leading-7 text-muted-foreground">
        상대가 연락하지 말라고 했거나 차단했다면, 다시 연락하지 않는 게 맞아요. 그 결정을 존중하는 것도 그 사람의 방식을 존중하는 일이에요.
      </p>

      <AnalyzeCta
        title="우리 대화에서 그 사람은 정말 회피형이었을까요"
        body="카톡 대화를 올리면 두 사람의 불안·회피 정도를 대화에서 직접 읽고, 어디서 다가가고 물러나는 고리가 반복됐는지 실제 말풍선으로 보여 드려요. 다시 연락해도 괜찮은지, 괜찮다면 어떤 말로 시작할지도요. 대화는 이 기기 안에서 읽고 서버에 저장하지 않아요."
      />
      <References items={REFS} />
    </ArticleShell>
  );
}
