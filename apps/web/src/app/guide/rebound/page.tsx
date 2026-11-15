/**
 * 심리 노트: 환승이별 — 그 사람은 왜 그렇게 빨리 다른 사람을 만날까.
 * 근거: 이별 뒤 빨리 새 관계를 시작한 사람은 자존감·안녕감이 높았지만 새 사람을 전 연인과 더 비교하고 전 연인과 연락도 더 함(Brumbaugh & Fraley 2015).
 * 쓰지 않는 것: "리바운드는 반드시 끝난다/돌아온다". 관계가 겹쳤다면(바람) 그건 다른 이야기라고 밝힌다.
 */
import type { Metadata } from "next";
import {
  AnalyzeCta, ArticleShell, Finding, H2, Marked, P, Paper, References,
} from "@/components/guide/article";
import { ReboundDoodle } from "@/components/guide/post-doodles";

export const metadata: Metadata = {
  alternates: { canonical: "/guide/rebound" },
  openGraph: { type: "article", siteName: "이별노트", locale: "ko_KR", title: "환승이별: 그 사람은 왜 그렇게 빨리 다른 사람을 만날까", description: "빨리 다른 사람을 만난다고 빨리 잊었다는 뜻은 아니에요. 리바운드 관계에 대한 연구.", images: [{ url: "/og/guide-rebound.png", width: 1200, height: 630 }] },
  title: "환승이별: 그 사람은 왜 그렇게 빨리 다른 사람을 만날까 — 이별노트",
  description:
    "헤어진 지 얼마 안 돼 새 사람을 만나는 그 사람. 나를 금방 잊은 걸까요? 이별 직후의 새 관계, 리바운드에 대한 연구와 지금 내가 할 수 있는 것을 정리했어요.",
};

const REFS = [
  "Brumbaugh, C. C., & Fraley, R. C. (2015). Too fast, too soon? An empirical investigation into rebound relationships. Journal of Social and Personal Relationships, 32(1), 99–118.",
  "Fox, J., & Tokunaga, R. S. (2015). Romantic partner monitoring after breakups: Attachment, dependence, distress, and post-dissolution online surveillance via social networking sites. Cyberpsychology, Behavior, and Social Networking, 18(9), 491–498.",
];

export default function ReboundPost() {
  return (
    <ArticleShell slug="rebound" kicker="심리 노트 · 상대의 마음" title="환승이별: 그 사람은 왜 그렇게 빨리 다른 사람을 만날까">
      <Paper tilt className="mb-4 mt-6">
        <blockquote className="flex flex-col gap-3 font-serif text-[20px] leading-9 md:text-[22px]">
          <p>빨리 다른 사람을 만난다고 해서, 빨리 잊었다는 뜻은 아니에요.</p>
          <p className="text-secondary-foreground">어떤 사람에게 새 관계는, 이별을 견디는 방법이에요.</p>
        </blockquote>
      </Paper>

      <ReboundDoodle />

      <P>
        헤어진 지 얼마 되지 않았는데 그 사람 곁에 다른 사람이 있어요. 나는 아직 하루하루를 버티고 있는데요.
        &ldquo;나는 그 정도였나&rdquo; 싶은 마음이 들죠. 먼저 하나만 나눠 볼게요.
      </P>
      <div className="rounded-xl bg-muted/70 p-5 text-[16px] leading-7">
        <b className="font-medium">헤어지기 전부터 다른 사람이 있었다면</b> 그건 이별 뒤의 리바운드가 아니라 신뢰를 깨뜨린 일이에요.
        그 아픔은 당연하고, 내가 부족해서 생긴 일이 아니에요. 이 글은 헤어진 뒤 빠르게 시작한 새 관계에 대한 이야기예요.
      </div>

      <H2>연구로 본 이별 직후의 새 관계</H2>
      <ol className="flex flex-col gap-8">
        <Finding n={1} title="빨리 시작한 사람이 겉으로는 더 괜찮아 보여요" source="Brumbaugh & Fraley, 2015">
          <p>
            이별 뒤 새 관계를 시작하기까지의 시간을 조사한 연구에서, 더 빨리 새 관계를 시작한 사람일수록 안녕감과 자존감이 높았고,
            자신이 매력적인 사람이라는 확신도 더 컸어요.
          </p>
          <p>새 관계는 이별로 흔들린 &lsquo;나는 괜찮은 사람인가&rsquo;라는 질문에 빠르게 답을 주는 방법이 되기도 해요.</p>
        </Finding>
        <Finding n={2} title="그런데 비교하고, 연락하게 돼요" source="Brumbaugh & Fraley, 2015">
          <p>
            같은 연구에서 빨리 새 관계를 시작한 사람일수록 <Marked>새 사람을 전 연인과 더 많이 비교했고, 전 연인과 연락도 더 많이</Marked> 했어요.
            빠른 새 관계가 전 관계를 완전히 정리했다는 뜻은 아니라는 거예요.
          </p>
        </Finding>
      </ol>
      <p className="font-hand text-[26px] leading-9 text-primary">빨리 채운 자리일수록, 지난 사람과 비교하게 돼요.</p>

      <H2>그렇다고 기다려야 할까요</H2>
      <P>
        이 연구는 리바운드 관계가 반드시 끝난다거나, 그 사람이 돌아온다고 말하지 않아요. 빨리 시작한 관계도 오래갈 수 있어요.
        그래서 &lsquo;저 관계는 금방 끝날 거야&rsquo;를 기다리며 지내는 건, 내 시간을 그 사람의 관계에 맡기는 일이 돼요.
      </P>
      <P>
        새 관계를 지켜보는 일도 마찬가지예요. 이별 뒤 SNS를 확인할수록 괴로움이 커진다는 연구가 있어요(Fox &amp; Tokunaga, 2015).
        <Marked> 새 연인의 사진을 확인하는 건, 상처를 매일 다시 여는 일이에요.</Marked>
      </P>

      <H2>지금 내가 할 수 있는 것</H2>
      <ol className="flex flex-col gap-6">
        {[
          ["비교를 멈추기", "그 사람의 새 연인과 나를 비교하는 건 끝이 없어요. 그 관계는 그 사람의 방식이고, 내 가치의 점수가 아니에요."],
          ["새 연인에게 연락하지 않기", "새 연인에게 연락하거나 두 사람 사이에 끼어드는 일은 나를 더 아프게 하고, 상대에게는 침범이 돼요."],
          ["내 쪽의 이별을 정리하기", "그 사람이 빨리 떠났다고 해서 내 이별까지 빨리 끝내야 하는 건 아니에요. 두 사람 사이에 무엇이 있었는지 이해하는 건 그 사람의 새 관계와 상관없이 나에게 필요한 일이에요."],
        ].map(([t, d], i) => (
          <li key={t} className="grid grid-cols-[28px_1fr] gap-x-3 gap-y-1">
            <span className="font-serif text-2xl leading-8 tabular-nums text-primary">{i + 1}</span>
            <h3 className="font-serif text-xl leading-8">{t}</h3>
            <p className="col-start-2 text-[17px] leading-8 text-secondary-foreground">{d}</p>
          </li>
        ))}
      </ol>

      <AnalyzeCta
        title="우리 사이에는 무엇이 있었을까요"
        body="그 사람의 새 관계와 상관없이, 두 사람 사이에서 반복된 장면은 대화에 남아 있어요. 카톡 대화를 올리면 두 사람의 애착 성향과 멀어진 흐름을 실제 말풍선으로 짚어 드려요. 대화는 이 기기 안에서 읽고 서버에 저장하지 않아요."
      />
      <References items={REFS} />
    </ArticleShell>
  );
}
