/**
 * 심리 노트: 이별 후 아픈 기간.
 * 근거: Sbarra & Emery 2005(58명 28일 일기 — 직후 감정 출렁임이 가장 크고, 사랑은 서서히 줄고, 전 애인과의 연락은 사랑·슬픔이 줄어드는 속도를 늦춤),
 *       Sbarra 2006(이별을 받아들이는 것이 슬픔 회복과 이어짐, 남은 사랑·애착 불안은 회복을 늦춤),
 *       Field 외 2009(대학생 192명 — 이별 뒤 시간이 짧을수록, 갑작스럽고 배신감이 클수록 괴로움이 큼; 횡단 조사),
 *       Chong & Fraley 2025(320명 — 전 애인과의 애착은 서서히 풀리고 중간 지점 약 4.18년, 연락·애착 성향에 따라 다름),
 *       Marshall 2012(464명 — 전 애인 페이스북 확인이 클수록 괴로움·그리움 큼, 성장 낮음; 상관),
 *       Tashiro & Frazier 2003(92명 — 이별 뒤 평균 다섯 가지 성장), Lewandowski & Bizzoco 2007(155명 — 나를 넓혀 주지 못한 관계가 끝나면 성장).
 * 원칙: '11주', '사귄 기간의 절반' 같은 수치는 원 연구로 확인되지 않아 사실로 쓰지 않는다(대중 기사·드라마 출처라고 밝힌다).
 *       회복 기간을 약속하지 않는다. 상관을 인과로 쓰지 않는다. 오래 일상이 무너지면 상담 연결.
 */
import type { Metadata } from "next";
import Link from "next/link";
import {
  AnalyzeCta, ArticleShell, Finding, H2, Marked, P, Paper, References,
} from "@/components/guide/article";
import { HealingCurveDoodle } from "@/components/guide/post-doodles";

const TITLE = "이별 후 아픈 기간, 얼마나 갈까";
const DESC = "이별의 아픔은 언제쯤 괜찮아질까요? '석 달이면 된다'는 말의 진짜 근거와, 실제 연구가 보여 준 회복의 모양, 그리고 회복을 더디게 하는 것과 돕는 것을 정리했어요.";

export const metadata: Metadata = {
  alternates: { canonical: "/guide/breakup-pain-how-long" },
  openGraph: { type: "article", siteName: "이별노트", locale: "ko_KR", title: TITLE, description: DESC, images: [{ url: "/og/guide-breakup-pain-how-long.png", width: 1200, height: 630 }] },
  title: `${TITLE} — 이별노트`,
  description: DESC,
};

const FLOW = [
  {
    title: "처음 몇 주가 가장 크게 출렁여요",
    body: "진지하게 사귀던 청년들을 미리 모집해 두고, 그중 이별한 58명이 28일 동안 하루에도 여러 번 감정을 기록했어요. 이별한 사람들은 사귀고 있는 사람들보다 감정이 훨씬 크게 오르내렸고, 특히 이별 직후에 그랬어요. 그 사람에 대한 사랑은 시간이 지나며 조금씩 줄었어요. 괜찮다가 갑자기 무너지는 날이 있는 건 회복이 실패한 게 아니라, 원래 그런 모양이에요.",
    source: "Sbarra & Emery, 2005",
  },
  {
    title: "받아들일수록 슬픔이 먼저 풀려요",
    body: "같은 일기 자료로 '언제 슬픔이 사귀는 사람들 수준으로 돌아오는지'를 본 연구에서, 이별을 받아들인 정도가 슬픔이 풀리는 것과 이어져 있었어요. 반대로 그 사람을 아직 많이 사랑하거나, 관계에 마음이 크게 매여 있는(애착 불안이 높은) 사람은 연구 기간 안에 슬픔이 풀릴 가능성이 낮았어요.",
    source: "Sbarra, 2006",
  },
  {
    title: "갑작스럽고 배신감이 클수록 더 아파요",
    body: "최근 이별한 대학생 192명을 조사했더니, 괴로움이 큰 사람들은 이별한 지 얼마 안 됐고, 먼저 헤어지자고 하지 않았고, 이별이 갑작스러웠고, 배신감을 느꼈어요. 아픔의 크기는 내가 약해서가 아니라, 이별이 어떻게 왔는지와도 이어져 있어요. 한 시점에 조사한 연구라 '몇 주면 낫는다'까지 말해 주지는 않아요.",
    source: "Field 외, 2009",
  },
  {
    title: "그 사람의 자리는 더 천천히 비워져요",
    body: "헤어진 사람 320명을 오래 따라간 연구에서, 전 애인과의 애착(힘들 때 떠오르고 기대고 싶은 마음)은 서서히 풀렸고, 평균적인 사람에게 그 중간 지점은 약 4년이었어요. 아픔이 4년 간다는 뜻이 아니에요. 일상은 먼저 돌아오고, 그 사람이 '마음속 기댈 자리'에서 내려오는 건 더 천천히 일어난다는 뜻이에요. 그 속도는 애착 성향과 전 애인과의 연락에 따라 달랐어요.",
    source: "Chong & Fraley, 2025",
  },
];

const HELP = [
  {
    title: "확인할수록 그리움이 커져요",
    body: "464명을 조사한 연구에서, 헤어진 상대의 페이스북을 자주 볼수록 이별의 괴로움과 그리움이 컸고 성장은 적었어요. 상관 연구라 확인이 원인이라고 단정할 수는 없지만, 앞의 일기 연구에서도 연락이 사랑과 슬픔이 줄어드는 속도를 늦췄어요.",
    source: "Marshall, 2012; Sbarra & Emery, 2005",
  },
  {
    title: "아픈 시간 안에서도 자라요",
    body: "이별한 대학생 92명은 평균 다섯 가지쯤, 다음 연애를 더 낫게 할 만한 변화를 스스로 꼽았어요. 나를 넓혀 주지 못하던 관계가 끝난 경우에는 잃었던 나를 되찾고 좋은 감정을 더 많이 느끼며 성장한다는 결과도 있어요.",
    source: "Tashiro & Frazier, 2003; Lewandowski & Bizzoco, 2007",
  },
];

const TODO = [
  ["날짜 대신 '좋은 날'을 세요", "달력에 그날 기분을 1~10으로 적어 보세요. 하루하루는 오르내려도, 2주씩 묶어 보면 내려오는 게 보여요. 나빠진 날은 실패가 아니라 원래 있는 출렁임이에요."],
  ["확인하는 길을 하나 닫아요", "그 사람의 프로필이나 SNS를 보는 길 하나를 숨기거나 알림을 꺼 두세요. 끊는 게 어렵다면 줄이는 것부터요."],
  ["무엇이 반복됐는지 적어요", "받아들인다는 건 '왜 끝났는지'를 내 말로 설명할 수 있게 되는 거예요. 자책 말고, 두 사람 사이에 반복된 장면을 적어 보세요."],
];

const REFS = [
  "Sbarra, D. A., & Emery, R. E. (2005). The emotional sequelae of nonmarital relationship dissolution: Analysis of change and intraindividual variability over time. Personal Relationships, 12(2), 213–232.",
  "Sbarra, D. A. (2006). Predicting the onset of emotional recovery following nonmarital relationship dissolution: Survival analyses of sadness and anger. Personality and Social Psychology Bulletin, 32(3), 298–312.",
  "Field, T., Diego, M., Pelaez, M., Deeds, O., & Delgado, J. (2009). Breakup distress in university students. Adolescence, 44(176), 705–727.",
  "Chong, J. Y., & Fraley, R. C. (2025). The long-term stability of affective bonds after romantic separation: Do attachments simply fade away? Social Psychological and Personality Science, 17(1), 120–133.",
  "Marshall, T. C. (2012). Facebook surveillance of former romantic partners: Associations with postbreakup recovery and personal growth. Cyberpsychology, Behavior, and Social Networking, 15(10), 521–526.",
  "Tashiro, T., & Frazier, P. (2003). \"I'll never be in a relationship like that again\": Personal growth following romantic relationship breakups. Personal Relationships, 10(1), 113–128.",
  "Lewandowski, G. W., Jr., & Bizzoco, N. M. (2007). Addition through subtraction: Growth following the dissolution of a low quality relationship. The Journal of Positive Psychology, 2(1), 40–54.",
];

export default function BreakupPainHowLongPost() {
  return (
    <ArticleShell slug="breakup-pain-how-long" kicker="심리 노트 · 이별 후" title={TITLE}>
      <Paper tilt className="mb-4 mt-6">
        <blockquote className="flex flex-col gap-3 font-serif text-[20px] leading-9 md:text-[22px]">
          <p>누구에게나 맞는 &lsquo;며칠&rsquo;은 없어요. 다만 아픔은 처음이 가장 크고, 출렁이면서 조금씩 내려와요.</p>
          <p className="text-secondary-foreground">그리고 그 속도를 늦추는 것과 돕는 것은 꽤 알려져 있어요.</p>
        </blockquote>
      </Paper>

      <HealingCurveDoodle />

      <P>
        괜찮아진 줄 알았는데, 노래 한 소절에 다시 처음으로 돌아간 것 같은 밤이 있어요.
        그럴 때 제일 궁금한 건 하나예요. 이거, 대체 언제 끝나요?
      </P>

      <H2>&lsquo;석 달이면 괜찮아진다&rsquo;는 말의 근거</H2>
      <P>
        &ldquo;이별 뒤 11주면 괜찮아진다&rdquo;는 말은 2015년 해외 기사들이 한 연구를 인용하며 퍼졌어요. 그런데 인용된 논문(Lewandowski & Bizzoco, 2007)의 초록에는
        회복 기간에 대한 숫자가 없고, 이별 뒤 6개월 안의 대학생 155명을 한 번 조사한 연구라 &lsquo;몇 주 만에 나았는지&rsquo;를 잴 수 있는 설계도 아니에요.
        &ldquo;사귄 기간의 절반&rdquo;이라는 공식은 드라마 대사에서 나온 말이에요.
      </P>
      <P>
        그러니 <Marked>정해진 날짜가 지났는데 아직 아프다고 해서, 내가 잘못하고 있는 게 아니에요.</Marked>
      </P>

      <H2>연구가 보여 준 회복의 모양</H2>
      <ol className="flex flex-col gap-8">
        {FLOW.map((f, i) => (
          <Finding key={f.title} n={i + 1} title={f.title} source={f.source}>
            <p>{f.body}</p>
          </Finding>
        ))}
      </ol>
      <p className="font-hand text-[26px] leading-9 text-primary">
        일상은 먼저 돌아오고, 그 사람의 자리는 천천히 비워져요.
      </p>

      <H2>더디게 하는 것, 돕는 것</H2>
      <ol className="flex flex-col gap-8">
        {HELP.map((f, i) => (
          <Finding key={f.title} n={i + 1} title={f.title} source={f.source}>
            <p>{f.body}</p>
          </Finding>
        ))}
      </ol>
      <P>
        그래서 <Marked>회복을 앞당기는 건 시간을 버티는 것보다, 다시 열어 보는 횟수를 줄이고 이별을 이해하는 쪽이에요.</Marked>
        {" "}연락을 끊는 시간을 어떻게 보내면 좋은지는{" "}
        <Link href="/guide/no-contact" className="text-primary underline underline-offset-4">노컨택 글</Link>에,
        유난히 오래 아픈 것 같다면{" "}
        <Link href="/guide/anxious-after-breakup" className="text-primary underline underline-offset-4">불안 애착과 이별</Link> 글에 더 적어 두었어요.
      </P>

      <H2>이럴 땐 혼자 버티지 마세요</H2>
      <P>
        몇 주가 지나도 잠을 거의 못 자거나, 먹지 못하거나, 일이나 학교를 이어 가기 어렵다면 이별의 아픔을 넘어선 신호일 수 있어요.
        이 글은 진단을 대신하지 않아요. 가까운 정신건강복지센터나 상담을 찾아 주세요. 나쁜 생각이 든다면 109에 바로 전화해 주세요.
      </P>

      <Paper className="mt-10">
        <h2 className="font-hand text-[26px] leading-none text-primary">이번 주에 할 수 있는 것</h2>
        <ol className="mt-3 flex flex-col gap-4">
          {TODO.map(([t, d], i) => (
            <li key={t} className="grid grid-cols-[24px_1fr] gap-x-2">
              <span className="font-serif text-xl tabular-nums text-primary">{i + 1}</span>
              <div>
                <p className="font-serif text-lg leading-8">{t}</p>
                <p className="text-[16px] leading-7 text-secondary-foreground">{d}</p>
              </div>
            </li>
          ))}
        </ol>
      </Paper>

      <AnalyzeCta
        title="우리 이별은 어디서부터 시작됐을까요"
        body="받아들이려면 먼저 이해해야 해요. 카톡 대화를 올리면 두 사람 사이에 반복된 장면과 그때 각자 바랐던 것을 애착 이론과 대화 연구의 틀로 정리해 드려요. 대화는 이 기기 안에서 읽고 서버에 저장하지 않아요."
      />
      <References items={REFS} />
    </ArticleShell>
  );
}
