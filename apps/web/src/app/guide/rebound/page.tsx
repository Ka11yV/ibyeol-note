/**
 * 심리 노트: 환승이별 — 그 사람은 왜 그렇게 빨리 다른 사람을 만날까.
 * 근거: 이별 뒤 빨리 새 관계를 시작한 사람은 자존감·안녕감이 높았지만 새 사람을 전 연인과 더 비교하고 전 연인과 연락도 더 함(Brumbaugh & Fraley 2015),
 * 차인 쪽·괴로움이 큰 사람일수록 이별을 잊으려는 이유로 새 사람과 가까워짐, 이 동기는 시간이 지나며 줄어듦(Barber & Cooper 2014),
 * 불안형은 새 사람에게 마음을 쏟을 때 전 연인에 대한 미련이 줄어듦(Spielmann, MacDonald & Wilson 2009),
 * 애착 성향에 따른 감정 조절(Mikulincer & Shaver 2007), 이별 뒤 SNS 확인과 괴로움(Fox & Tokunaga 2015).
 * 쓰지 않는 것: "리바운드는 반드시 끝난다/돌아온다", 확률. 관계가 겹쳤다면(바람) 그건 다른 이야기라고 밝힌다.
 * 연애 중인 상대에게 끼어들기, 새 연인에게 연락하기, SNS 지켜보기는 권하지 않는다.
 */
import type { Metadata } from "next";
import Link from "next/link";
import {
  AnalyzeCta, ArticleShell, Finding, H2, Marked, P, Paper, References,
} from "@/components/guide/article";
import { ReboundDoodle, ReboundReasonsDoodle } from "@/components/guide/post-doodles";

export const metadata: Metadata = {
  alternates: { canonical: "/guide/rebound" },
  openGraph: { type: "article", siteName: "이별노트", locale: "ko_KR", title: "환승이별: 그 사람은 왜 그렇게 빨리 다른 사람을 만날까", description: "빨리 다른 사람을 만난다고 빨리 잊었다는 뜻은 아니에요. 리바운드 관계에 대한 연구.", images: [{ url: "/og/guide-rebound.png", width: 1200, height: 630 }] },
  title: "환승이별: 그 사람은 왜 그렇게 빨리 다른 사람을 만날까 — 이별노트",
  description:
    "헤어진 지 얼마 안 돼 새 사람을 만나는 그 사람. 나를 금방 잊은 걸까요? 빨리 새 관계를 시작하는 네 가지 이유, 그 관계에 대한 연구, 그리고 다시 만나고 싶을 때 해야 할 것과 하지 말아야 할 것을 정리했어요.",
};

const REFS = [
  "Marshall, T. C. (2012). Facebook surveillance of former romantic partners: Associations with postbreakup recovery and personal growth. Cyberpsychology, Behavior, and Social Networking, 15(10), 521–526.",
  "Brumbaugh, C. C., & Fraley, R. C. (2015). Too fast, too soon? An empirical investigation into rebound relationships. Journal of Social and Personal Relationships, 32(1), 99–118.",
  "Barber, L. L., & Cooper, M. L. (2014). Rebound sex: Sexual motives and behaviors following a relationship breakup. Archives of Sexual Behavior, 43(2), 251–265.",
  "Spielmann, S. S., MacDonald, G., & Wilson, A. E. (2009). On the rebound: Focusing on someone new helps anxiously attached individuals let go of ex-partners. Personality and Social Psychology Bulletin, 35(10), 1382–1394.",
  "Mikulincer, M., & Shaver, P. R. (2007). Attachment in adulthood: Structure, dynamics, and change. Guilford Press.",
  "Fox, J., & Tokunaga, R. S. (2015). Romantic partner monitoring after breakups: Attachment, dependence, distress, and post-dissolution online surveillance via social networking sites. Cyberpsychology, Behavior, and Social Networking, 18(9), 491–498.",
];

function Steps({ items }: { items: [string, string][] }) {
  return (
    <ol className="flex flex-col gap-6">
      {items.map(([t, d], i) => (
        <li key={t} className="grid grid-cols-[28px_1fr] gap-x-3 gap-y-1">
          <span className="font-serif text-2xl leading-8 tabular-nums text-primary">{i + 1}</span>
          <h3 className="font-serif text-xl leading-8">{t}</h3>
          <p className="col-start-2 text-[17px] leading-8 text-secondary-foreground">{d}</p>
        </li>
      ))}
    </ol>
  );
}

export default function ReboundPost() {
  return (
    <ArticleShell slug="rebound" kicker="심리 노트 · 상대의 마음" title="환승이별: 그 사람은 왜 그렇게 빨리 다른 사람을 만날까">
      <Paper tilt className="mb-4 mt-6">
        <blockquote className="flex flex-col gap-3 font-serif text-[20px] leading-9 md:text-[22px]">
          <p>빨리 다른 사람을 만난다고 해서, 빨리 잊었다는 뜻은 아니에요.</p>
          <p className="text-secondary-foreground">어떤 사람에게 새 관계는, 이별을 견디는 방법이에요.</p>
        </blockquote>
      </Paper>

      <P>
        헤어진 지 얼마 되지 않았는데 그 사람 곁에 다른 사람이 있어요. 나는 아직 하루하루를 버티고 있는데요.
        &ldquo;나는 그 정도였나&rdquo;, &ldquo;벌써 다 잊은 건가&rdquo; 싶은 마음이 들죠. 이 글에서는 그 사람이 왜 그렇게 빨리 새 사람을 만나는지,
        그 관계는 어떤 모습인지, 그리고 지금 내가 무엇을 하면 좋은지 연구로 차근차근 짚어 볼게요.
      </P>

      <H2>&lsquo;환승&rsquo;에는 두 가지가 있어요</H2>
      <P>&ldquo;환승이별&rdquo;이라는 말은 서로 다른 두 상황에 같이 쓰여요. 먼저 내 경우가 어느 쪽인지 나눠 볼게요.</P>
      <div className="flex flex-col gap-3">
        <div className="rounded-xl bg-muted/70 p-5 text-[16px] leading-7">
          <b className="font-medium">헤어지기 전부터 다른 사람이 있었다면</b> 그건 이별 뒤의 새 관계가 아니라 신뢰를 깨뜨린 일이에요.
          그 아픔은 당연하고, 내가 부족해서 생긴 일이 아니에요. 이 경우의 마음은 이 글과 다른 이야기예요.
        </div>
        <div className="rounded-xl bg-card p-5 text-[16px] leading-7 ring-1 ring-border">
          <b className="font-medium">헤어진 뒤 빠르게 새 사람을 만났다면</b> 심리학에서는 이를 &lsquo;리바운드 관계&rsquo;라고 불러요. 이 글은 이 경우에 대한 이야기예요.
        </div>
      </div>

      <H2>왜 그렇게 빨리 만날까: 네 가지 이유</H2>
      <P>빨리 새 사람을 만나는 이유는 사람마다, 또 관계마다 달라요. 연구에서 보이는 이유를 네 가지로 정리하면 이래요.</P>

      <ReboundReasonsDoodle />

      <ol className="flex flex-col gap-8">
        <Finding n={1} title="다시 괜찮은 사람이라고 느끼고 싶어서" source="Brumbaugh & Fraley, 2015">
          <p>
            이별 뒤 새 관계를 시작하기까지의 시간을 조사한 연구에서, 더 빨리 새 관계를 시작한 사람일수록 안녕감과 자존감이 높았고,
            자신이 매력적인 사람이라는 확신도 더 컸어요. 다만 함께 나타난 경향이라, 무엇이 먼저인지는 알 수 없어요.
          </p>
          <p>
            이별은 &lsquo;나는 괜찮은 사람인가&rsquo;를 흔들어요. 누군가 나를 다시 좋아해 주는 경험은 그 질문에 가장 빠르게 답을 줘요.
            그 사람의 새 관계는 나보다 새 사람이 나아서라기보다, <Marked>자기 자신을 다시 세우려는 방법</Marked>일 수 있어요.
          </p>
        </Finding>
        <Finding n={2} title="아픔을 덮고 싶어서" source="Barber & Cooper, 2014">
          <p>
            이별 뒤 새 사람과의 친밀한 만남을 조사한 연구에서, 이별을 통보받은 쪽이거나 괴로움이 큰 사람일수록
            &ldquo;전 연인을 잊으려고&rdquo;, &ldquo;마음을 달래려고&rdquo; 새 사람과 가까워지는 경향이 있었어요.
          </p>
          <p>그리고 이런 이유는 이별 뒤 시간이 지나면서 점점 줄어들었어요. 아픔이 클 때 잠시 기대는 곳이 되기도 한다는 뜻이에요.</p>
        </Finding>
        <Finding n={3} title="애착 성향에 따라 이유가 달라요" source="Mikulincer & Shaver, 2007">
          <p>
            애착 이론에서 보면, 감정을 꺼 두는 데 익숙한 회피형에게 새 관계는 이별의 감정을 마주하지 않아도 되는 출구가 될 수 있어요.
            반대로 혼자 남는 걸 견디기 힘든 불안형에게 새 관계는 빈자리를 빨리 채워 불안을 달래는 방법이 될 수 있어요.
          </p>
          <p>
            같은 &lsquo;빠른 새 연애&rsquo;도 속은 다를 수 있어요. 그 사람의 성향이 궁금하다면
            <Link href="/guide/avoidant-after-breakup" className="underline underline-offset-4"> 회피형 글</Link>과
            <Link href="/guide/anxious-after-breakup" className="underline underline-offset-4"> 불안형 글</Link>을 함께 읽어 보세요.
          </p>
        </Finding>
        <Finding n={4} title="마음은 이미 먼저 떠나 있었을 수도 있어요" source="연구 결과가 아니라, 함께 생각해 볼 가능성이에요">
          <p>
            정직하게 말하면 이 가능성도 있어요. 관계 중에 이미 마음이 천천히 멀어져 있었다면, 이별을 먼저 말한 사람은 함께 있는 동안 이별을 조금씩 겪어 온 거예요.
            그래서 나에게는 너무 빨라 보이는 새 시작이, 그 사람에게는 오래 정리한 끝의 시작일 수 있어요.
            헤어지자고 한 사람의 마음은 <Link href="/guide/the-one-who-left" className="underline underline-offset-4">이 글</Link>에 더 자세히 적었어요.
          </p>
        </Finding>
      </ol>

      <H2>그 관계는 어떤 모습일까</H2>
      <ReboundDoodle />
      <ol className="flex flex-col gap-8">
        <Finding n={5} title="빨리 시작한 사람은 지난 사람과 더 비교했어요" source="Brumbaugh & Fraley, 2015">
          <p>
            빨리 새 관계를 시작한 사람일수록 <Marked>새 사람을 전 연인과 더 많이 비교했고, 전 연인과 연락도 더 많이</Marked> 했어요.
            빠른 새 관계가 전 관계를 완전히 정리했다는 뜻은 아니라는 거예요.
          </p>
        </Finding>
      </ol>
      <P>
        그렇다고 &ldquo;리바운드는 금방 끝난다&rdquo;고 말할 수는 없어요. 빨리 시작한 관계가 오래가는 경우도 있고,
        리바운드 관계가 얼마나 오래가는지는 아직 연구가 많지 않아요. 무엇보다 <Marked>밖에서 보는 사람은 그 관계의 속을 알 수 없어요.</Marked>
        사진 몇 장, 스토리 몇 개로 그 관계를 판단하려 할수록 내 마음만 더 흔들려요.
      </P>
      <p className="font-hand text-[26px] leading-9 text-primary">빨리 채운 자리일수록, 지난 사람과 비교하게 돼요.</p>

      <H2>새 관계가 이별을 돕기도 해요</H2>
      <ol className="flex flex-col gap-8">
        <Finding n={6} title="불안형은 새 사람에게 마음을 쏟을 때 미련이 줄었어요" source="Spielmann, MacDonald & Wilson, 2009">
          <p>
            불안 애착이 강한 사람들은 보통 전 연인을 오래 붙잡고 있어요. 그런데 이 사람들이 새로운 사람에게 마음을 둘 수 있다고 느낄 때,
            전 연인에 대한 미련이 눈에 띄게 줄었어요.
          </p>
        </Finding>
      </ol>
      <P>
        그러니 &ldquo;나도 빨리 누굴 만나야 하나&rdquo; 고민된다면 장단점을 함께 보세요. 새 사람은 자존감을 되찾고 미련을 줄이는 데 도움이 될 수 있어요.
        다만 아직 지난 관계를 이해하지 못한 채 시작하면, 새 사람을 지난 사람과 비교하거나 같은 패턴을 반복하기 쉬워요.
        새 사람이 상처를 덮는 붕대가 되기보다, 마음이 조금 정리된 뒤의 시작이 될 때 두 사람 모두에게 좋아요.
      </P>

      <H2>그래도 다시 만나고 싶다면</H2>
      <P>그 사람에게 새 연인이 있어도 마음이 남아 있을 수 있어요. 그 마음은 잘못이 아니에요. 다만 지금은 해야 할 것과 하지 말아야 할 것이 분명해요.</P>
      <div className="paper relative flex flex-col gap-4 rounded-[4px] py-7 pl-[calc(var(--margin-x)+14px)] pr-5 sm:pr-6">
        <span className="tape" aria-hidden />
        <span className="font-hand text-[24px] leading-none text-primary">하지 말아야 할 것</span>
        <ul className="flex list-disc flex-col gap-2 pl-5 text-[16px] leading-7">
          <li>두 사람 사이에 끼어들거나 관계를 흔들려는 연락</li>
          <li>새 연인에게 연락하거나 새 연인을 깎아내리는 말</li>
          <li>두 사람의 SNS를 매일 확인하기. 이별 뒤 괴로움이 클수록 SNS를 더 자주 확인하게 되고, 자주 확인하는 사람일수록 회복도 더뎠어요 (Fox &amp; Tokunaga, 2015; Marshall, 2012)</li>
          <li>&ldquo;금방 끝날 거야&rdquo;만 기다리며 내 시간을 멈춰 두기</li>
        </ul>
        <span className="pt-2 font-hand text-[24px] leading-none text-primary">해 볼 수 있는 것</span>
        <ul className="flex list-disc flex-col gap-2 pl-5 text-[16px] leading-7">
          <li>그 사람의 관계와 상관없이, 우리가 어디서 엇갈렸는지 이해하기</li>
          <li>그 시간 동안 나를 돌보고, 다시 만난다면 무엇이 달라져야 하는지 알아 두기</li>
          <li>다시 이어질지는 그 사람이 지금의 관계를 정리한 뒤에 그 사람이 정할 일이라는 걸 받아들이기</li>
        </ul>
      </div>
      <P>
        새 연인이 있는 그 사람에게서 연락이 온다면, 반가운 마음보다 먼저 확인할 것이 있어요. 그 사람이 지금 관계를 정리했는지, 나에게 무엇을 바라는지요.
        자세한 이야기는 <Link href="/guide/ex-reached-out" className="underline underline-offset-4">연락이 왔을 때 글</Link>에 정리해 두었어요.
      </P>

      <H2>지금 내가 할 수 있는 것</H2>
      <Steps items={[
        ["비교를 멈추기", "그 사람의 새 연인과 나를 비교하는 건 끝이 없어요. 그 관계는 그 사람의 방식이고, 내 가치의 점수가 아니에요."],
        ["내 이별까지 서두르지 않기", "그 사람이 빨리 떠났다고 해서 내 이별까지 빨리 끝내야 하는 건 아니에요. 나에게는 나의 속도가 있어요."],
        ["확인하는 습관 줄이기", "프로필, 스토리, 새 연인의 계정을 보는 횟수를 오늘부터 하나씩 줄여 보세요. 대화방과 프로필을 첫 화면에서 치우는 것부터 시작해도 좋아요."],
        ["내 쪽의 이별을 이해하기", "두 사람 사이에 무엇이 있었는지 이해하는 건, 그 사람의 새 관계와 상관없이 나에게 필요한 일이에요. 다시 만나든 새 사람을 만나든, 같은 자리에서 다시 아프지 않으려면요."],
      ]} />
      <p className="font-hand text-[26px] leading-9 text-primary">그 사람의 속도는 그 사람의 것, 내 이별은 내 속도로.</p>

      <AnalyzeCta
        title="우리 사이에는 무엇이 있었을까요"
        body="그 사람의 새 관계와 상관없이, 두 사람 사이에서 반복된 장면은 대화에 남아 있어요. 카톡 대화를 올리면 두 사람의 애착 성향과 멀어진 흐름을 실제 말풍선으로 짚어 드려요. 대화는 이 기기 안에서 읽고 서버에 저장하지 않아요."
      />
      <References items={REFS} />
    </ArticleShell>
  );
}
