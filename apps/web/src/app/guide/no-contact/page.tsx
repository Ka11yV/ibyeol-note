/**
 * 심리 노트: 노컨택. 재회를 원하는 사람을 위한 글로 쓰되, 연구로 확인되는 것만 사실로 쓴다.
 * - 쓰는 것: 재회는 흔하다(Halpern-Meekin 2013), 이별 직후의 매달림·압박은 상대를 더 멀어지게 한다(요구-철회, 반발, 원치 않는 추구).
 * - 쓰지 않는 것: "노컨택하면 재회 확률이 올라간다" 같은 연구로 확인되지 않은 주장, 기간 공식, 상대를 조종하는 법.
 * - 상대가 거절·차단했으면 연락하지 말라고 분명히 쓴다 (서비스 원칙).
 */
import type { Metadata } from "next";
import { Check } from "lucide-react";
import {
  AnalyzeCta, ArticleShell, Finding, H2, Marked, P, Paper, References,
} from "@/components/guide/article";
import { NoContactFlowDoodle } from "@/components/guide/post-doodles";

export const metadata: Metadata = {
  alternates: { canonical: "/guide/no-contact" },
  openGraph: { type: "article", siteName: "이별노트", locale: "ko_KR", title: "다시 만나고 싶다면, 노컨택부터 해야 하는 이유", description: "이별 직후의 연락이 왜 기회를 닫는지, 노컨택 동안 무엇을 해야 하는지 연구로 정리했어요.", images: [{ url: "/og/guide-no-contact.png", width: 1200, height: 630 }] },
  title: "다시 만나고 싶다면, 노컨택부터 해야 하는 이유 — 이별노트",
  description:
    "헤어진 연인과 다시 만나는 일은 생각보다 흔해요. 그런데 그 기회는 이별 직후의 연락으로 닫히곤 해요. 노컨택이 왜 첫 단계인지, 그동안 무엇을 해야 하는지 연구를 바탕으로 정리했어요.",
};

const REASONS = [
  {
    title: "지금 보내는 연락은 갈망에 가까울 수 있어요",
    body: "최근 이별을 당했지만 여전히 깊이 사랑하고 있던 15명의 뇌를 촬영한 연구에서, 헤어진 상대의 사진을 볼 때 보상과 갈망에 관여하는 영역이 활성화됐어요. 중독에서 갈망과 관련된 영역과 겹치는 곳이에요. 그래서 이런 상태에서 보내는 메시지는 차분한 판단보다 충동에 가까울 수 있어요.",
    source: "Fisher 외, 2010",
  },
  {
    title: "다가갈수록 상대는 물러나요",
    body: "부부 갈등 연구에서 자주 확인되는 패턴이 '요구-철회'예요. 한 사람이 변화를 요구하며 다가갈수록 다른 사람은 방어하거나 입을 닫고 물러나요. 이별 뒤의 잦은 연락도 이런 고리를 만들기 쉬워요.",
    source: "Christensen & Heavey, 1990",
  },
  {
    title: "압박을 느끼면 사람은 반대로 가요",
    body: "선택의 자유가 위협받는다고 느끼면, 사람은 그 자유를 되찾으려고 오히려 반대 방향을 택해요. 심리학에서 '반발'이라고 부르는 반응이에요. \"한 번만 다시 생각해 줘\"가 반복될수록, 상대에게는 다시 만나는 일이 스스로 고른 선택이 아니라 떠밀리는 일로 느껴져요.",
    source: "Brehm, 1966",
  },
  {
    title: "반복된 연락은 '침범'으로 느껴질 수 있어요",
    body: "원치 않는 연락과 접근이 반복되는 경험을 조사한 연구에서, 받는 사람들은 이런 행동을 거의 모두 성가시게 느꼈고, 일부는 위협적이고 사생활을 침해한다고 느꼈어요. 대응으로는 피하기, 거리 두기와 자기 보호, 맞대응 등이 나타났어요. 이별 뒤의 메시지 폭탄이나 집 앞에서 기다리기도 상대에게는 이런 침범으로 느껴질 수 있어요.",
    source: "Cupach & Spitzberg, 2000",
  },
];

const MYTHS = [
  {
    q: "30일만 참으면 상대가 먼저 연락 와요",
    a: "정해진 기간이 지나면 상대가 돌아온다는 연구는 없어요. 21일, 30일, 60일 같은 숫자는 대부분 경험담이에요. 날짜를 세며 기다리면 그 기간은 회복이 아니라 대기 시간이 돼요. 기준은 날짜가 아니라 아래에 적은 내 상태예요.",
  },
  {
    q: "노컨택은 밀당이에요",
    a: "상대에게 신호를 보내려고 하는 노컨택은 오래가지 못해요. 상대가 반응하지 않으면 불안해서 결국 연락하게 되거든요. 노컨택은 상대를 움직이는 수가 아니라, 다음 대화를 망치지 않을 상태를 만드는 시간이에요.",
  },
  {
    q: "SNS에 잘 지내는 모습을 올려야 해요",
    a: "보여 주기 위한 게시물은 대부분 티가 나고, 올린 뒤 상대가 봤는지 확인하게 만들어요. 확인하는 순간 노컨택은 깨진 거예요. 바뀐 모습은 올리는 게 아니라, 나중에 대화할 때 자연스럽게 드러나야 힘이 있어요.",
  },
];

const PREPARE = [
  {
    t: "무엇이 반복됐는지 이해하기",
    d: "다시 만나도 같은 장면에서 같은 말을 주고받으면 결과도 같기 쉬워요. 두 사람이 어디서 자꾸 멈췄는지, 그때 각자 무엇을 바랐는지 아는 게 노컨택 동안 할 수 있는 가장 중요한 일이에요.",
  },
  {
    t: "내 쪽의 몫을 실제로 바꾸기",
    d: "약속이 아니라 행동으로요. 연락이 늦으면 불안해서 몰아붙였다면 그 불안을 다루는 법을, 서운한 걸 쌓아 두다 터뜨렸다면 그때그때 말하는 법을 연습해요. 다시 대화하게 됐을 때 상대가 알아차리는 건 이 변화예요.",
  },
  {
    t: "감정이 가라앉은 상태 만들기",
    d: "확인하고 싶은 충동, 밤마다 대화를 다시 읽는 습관이 줄어들어야 다음 대화에서 같은 말이 반복되지 않아요. 아래 체크리스트가 기준이에요.",
  },
];

const READY = [
  "하루 중 그 사람을 확인하고 싶은 순간이 눈에 띄게 줄었어요",
  "연락을 보냈는데 답이 없어도, 내 하루가 무너지지 않을 것 같아요",
  "그때 왜 엇갈렸는지 내 말로 설명할 수 있어요",
  "다시 대화한다면 무엇을 다르게 말할지 알아요",
];

const REFS = [
  "Halpern-Meekin, S., Manning, W. D., Giordano, P. C., & Longmore, M. A. (2013). Relationship churning in emerging adulthood: On/off relationships and sex with an ex. Journal of Adolescent Research, 28(2), 166–188.",
  "Fisher, H. E., Brown, L. L., Aron, A., Strong, G., & Mashek, D. (2010). Reward, addiction, and emotion regulation systems associated with rejection in love. Journal of Neurophysiology, 104(1), 51–60.",
  "Christensen, A., & Heavey, C. L. (1990). Gender and social structure in the demand/withdraw pattern of marital conflict. Journal of Personality and Social Psychology, 59(1), 73–81.",
  "Brehm, J. W. (1966). A theory of psychological reactance. Academic Press.",
  "Cupach, W. R., & Spitzberg, B. H. (2000). Obsessive relational intrusion: Incidence, perceived severity, and coping. Violence and Victims, 15(4), 357–372.",
  "Marshall, T. C. (2012). Facebook surveillance of former romantic partners: Associations with postbreakup recovery and personal growth. Cyberpsychology, Behavior, and Social Networking, 15(10), 521–526.",
];

export default function NoContactPost() {
  return (
    <ArticleShell slug="no-contact" kicker="심리 노트 · 이별 후" title="다시 만나고 싶다면, 노컨택부터 해야 하는 이유">
      <Paper tilt className="mb-4 mt-6">
        <blockquote className="flex flex-col gap-3 font-serif text-[20px] leading-9 md:text-[22px]">
          <p>헤어진 연인과 다시 만나는 일은 생각보다 흔해요.</p>
          <p className="text-secondary-foreground">그런데 그 기회는, 이별 직후에 보낸 연락 때문에 닫히곤 해요.</p>
        </blockquote>
      </Paper>

      <NoContactFlowDoodle />

      <H2>재회는 드문 일이 아니에요</H2>
      <P>
        미국 오하이오주의 17~24세 청년 792명을 조사한 연구에서, 지금 또는 가장 최근 연애한 사람의 <Marked>약 45%가 헤어진 뒤 같은 사람과 다시 만난 적이 있었어요</Marked>(Halpern-Meekin 외, 2013).
        {" "}헤어지고 다시 만나는 건 특별한 사람들의 이야기가 아니라, 꽤 많은 연인이 겪는 일이에요.
      </P>
      <P>
        다만 헤어졌다 다시 만나는 일은 한 번으로 끝나지 않고 되풀이되기도 해요. 그래서 중요한 건 &lsquo;다시 만날 수 있느냐&rsquo;보다
        &lsquo;어떤 상태로 다시 마주하느냐&rsquo;예요. 노컨택은 그 상태를 만드는 시간이에요.
      </P>

      <H2>노컨택이란</H2>
      <P>
        헤어진 뒤 일정 기간 <Marked>먼저 연락하지 않고, 상대의 소식도 찾아보지 않는 것</Marked>이에요.
      </P>
      <dl className="grid gap-3 sm:grid-cols-2">
        {[
          ["먼저 연락하지 않기", "메시지, 전화, 술 마신 뒤의 연락, 지인을 통한 안부, \"잘 지내?\" 한 줄까지"],
          ["확인하지 않기", "프로필, 상태 메시지, SNS, 지인을 통해 듣는 소식"],
        ].map(([t, d]) => (
          <div key={t} className="flex flex-col gap-1 rounded-xl bg-card p-5 ring-1 ring-border">
            <dt className="font-serif text-lg">{t}</dt>
            <dd className="text-[15px] leading-7 text-muted-foreground">{d}</dd>
          </div>
        ))}
      </dl>
      <P>
        뒤쪽도 앞쪽만큼 중요해요. 헤어진 상대의 SNS를 자주 확인한 사람일수록 그리움과 괴로움이 더 컸다는 연구가 있어요(Marshall, 2012).
        확인하다 보면 결국 연락하고 싶어지고, 그 연락이 아래의 문제를 만들어요.
      </P>

      <H2>이별 직후의 연락이 기회를 닫는 이유</H2>
      <ol className="flex flex-col gap-8">
        {REASONS.map((r, i) => (
          <Finding key={r.title} n={i + 1} title={r.title} source={r.source}>
            <p>{r.body}</p>
          </Finding>
        ))}
      </ol>
      <p className="font-hand text-[26px] leading-9 text-primary">
        노컨택은 이 네 가지를 한 번에 멈추는 가장 확실한 방법이에요.
      </p>

      <H2>노컨택 동안 해야 할 것</H2>
      <P>연락을 참는 것만으로는 부족해요. 다시 마주했을 때 같은 장면이 반복되지 않게 준비하는 시간이에요.</P>
      <ol className="flex flex-col gap-6">
        {PREPARE.map((x, i) => (
          <li key={x.t} className="grid grid-cols-[28px_1fr] gap-x-3 gap-y-1">
            <span className="font-serif text-2xl leading-8 tabular-nums text-primary">{i + 1}</span>
            <h3 className="font-serif text-xl leading-8">{x.t}</h3>
            <p className="col-start-2 text-[17px] leading-8 text-secondary-foreground">{x.d}</p>
          </li>
        ))}
      </ol>

      <H2>커뮤니티에서 자주 듣는 말</H2>
      <div className="flex flex-col divide-y divide-border border-y border-border">
        {MYTHS.map((m) => (
          <div key={m.q} className="flex flex-col gap-2 py-5">
            <p className="font-serif text-lg leading-7">&ldquo;{m.q}&rdquo;</p>
            <p className="text-[16px] leading-7 text-secondary-foreground">{m.a}</p>
          </div>
        ))}
      </div>

      <H2>언제 끝내도 될까요</H2>
      <P>날짜보다 내 상태가 기준이에요. 이 네 가지가 맞아야 다음 대화가 이전과 달라질 수 있어요.</P>
      <ul className="flex flex-col gap-3">
        {READY.map((t) => (
          <li key={t} className="flex gap-3 text-[17px] leading-8">
            <Check className="mt-2 size-4 shrink-0 text-primary" strokeWidth={2} aria-hidden />
            <span>{t}</span>
          </li>
        ))}
      </ul>

      <H2>연락하지 말아야 할 때</H2>
      <div className="flex flex-col gap-4 rounded-xl bg-muted/70 p-5 text-[16px] leading-7">
        <p>
          <b className="font-medium">상대가 연락하지 말라고 했거나 차단했다면,</b> 다시 연락하지 않는 게 맞아요.
          이때 연락은 앞에서 말한 &lsquo;침범&rsquo;이 되고, 경우에 따라 법적인 문제가 될 수도 있어요.
          상대가 마음을 바꾼다면 그건 상대가 먼저 정할 일이에요.
        </p>
        <p>
          <b className="font-medium">폭력, 협박, 지나친 통제가 있었던 관계였다면</b> 재회보다 안전이 먼저예요.
          여성긴급전화 1366이나 경찰 112에 도움을 요청하세요.
        </p>
      </div>

      <Paper className="mt-10">
        <h2 className="font-hand text-[26px] leading-none text-primary">오늘 할 수 있는 것 하나</h2>
        <p className="mt-2 text-[17px] leading-8">
          그 사람의 프로필과 대화방을 휴대폰 첫 화면에서 보이지 않는 곳으로 옮겨 두세요. 지우지 않아도 괜찮아요.
          충동적으로 보내는 한 통을 막는 가장 쉬운 방법이에요.
        </p>
      </Paper>

      <AnalyzeCta
        title="우리는 어디서 자꾸 엇갈렸을까요"
        body="노컨택 동안 가장 먼저 할 일은 무엇이 반복됐는지 아는 거예요. 카톡 대화를 올리면 두 사람이 자꾸 멈췄던 장면을 찾아, 애착 성향과 함께 이유를 적어 드려요. 다시 연락해도 괜찮은지, 괜찮다면 어떤 말로 시작할지도요. 대화는 이 기기 안에서 읽고 서버에 저장하지 않아요."
      />
      <References items={REFS} />
    </ArticleShell>
  );
}
