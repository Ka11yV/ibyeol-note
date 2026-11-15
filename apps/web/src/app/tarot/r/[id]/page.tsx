/** 타로 결과: 세 장 + 무료 뜻 + (결제 시) 깊은 풀이 */
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteFooter } from "@/components/legal/site-footer";
import { SafetyBanner } from "@/components/result/safety-banner";
import { TarotDeepLoader, TarotDeepPaywall, TarotDeepView } from "@/components/tarot/tarot-deep";
import { TarotReveal } from "@/components/tarot/tarot-reveal";
import { RememberTarot } from "@/components/tarot/recent-tarot";
import { buttonVariants } from "@/components/ui/button";
import { readGrobleTarotProductId } from "@/lib/payments/groble";
import { getTarot } from "@/lib/server/tarot";
import { KIND_LABEL, SITUATION_LABEL } from "@/lib/tarot/spread";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "타로 결과 — 이별노트",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

const price = () => {
  const n = Number(process.env.TAROT_PRICE_KRW);
  return `${(Number.isSafeInteger(n) && n > 0 ? n : 2900).toLocaleString("ko-KR")}원`;
};

export default async function TarotResultPage({ params, searchParams }: {
  params: Promise<{ id: string }>; searchParams: Promise<{ t?: string }>;
}) {
  const [{ id }, { t }] = await Promise.all([params, searchParams]);
  const v = await getTarot(id, t ?? null);
  if (!v || !t) notFound();
  const blocked = v.situation === "blocked";

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-2xl flex-col overflow-x-clip px-5 md:px-8">
      <header className="flex items-center justify-between py-5">
        <Link href="/" className="font-serif text-lg">이별노트</Link>
        <Link href="/tarot" className="text-sm text-muted-foreground transition-colors hover:text-foreground">새로 뽑기</Link>
      </header>
      <main className="flex flex-col gap-10 pb-8 pt-4">
        {v.safetyFlag && <SafetyBanner />}
        <div className="flex flex-col gap-2">
          <span className="text-sm text-muted-foreground">{SITUATION_LABEL[v.situation]}</span>
          <h1 className="font-serif text-[28px] leading-snug md:text-[34px]">{v.kind === "custom" ? "내가 물어본 질문" : KIND_LABEL[v.kind]}</h1>
        </div>

        <RememberTarot id={v.id} token={t} createdAt={v.createdAt} question={v.kind === "custom" ? "직접 물어본 질문" : KIND_LABEL[v.kind]} cards={v.cards.slice(0, 3).map((c) => c.n)} />
        <TarotReveal id={v.id} cards={v.cards} kind={v.kind} situation={v.situation} />

        {blocked && (
          <p className="rounded-xl bg-muted/70 p-5 text-[15px] leading-7">
            차단은 그 사람이 분명하게 전한 마음이에요. 이번 카드는 다시 다가가는 방법보다, 지금 내 마음을 정리하는 쪽으로 읽어 주세요.
          </p>
        )}

        {v.deep ? <TarotDeepView deep={v.deep} />
          : v.isPaid ? <TarotDeepLoader id={v.id} token={t} initialFailed={v.status === "failed"} />
          : <TarotDeepPaywall id={v.id} token={t} priceLabel={price()} available={!!readGrobleTarotProductId()} blocked={blocked} extraCount={v.extraCount} />}

        <section className="flex flex-col gap-4 border-t border-border pt-8">
          <h2 className="font-serif text-[24px] leading-snug">카드가 보여 준 흐름, 실제 대화에서 확인해 보세요</h2>
          <p className="text-[16px] leading-7 text-secondary-foreground">
            카톡 대화를 올리면 두 사람이 어디서 자꾸 엇갈렸는지, 그 사람의 애착 성향은 어떤지 실제 말풍선으로 보여 드려요.
            대화는 이 기기 안에서 읽고 서버에 저장하지 않아요.
          </p>
          <Link href="/analyze" className={buttonVariants({ size: "lg", className: "h-12 w-fit rounded-full px-7 text-base" })}>내 대화로 알아보기</Link>
        </section>
        <p className="text-xs leading-5 text-muted-foreground">
          타로는 재미로 보는 콘텐츠예요. 앞일을 약속하지 않아요. 카드 그림은 파멜라 콜먼 스미스의 1909년 원본(퍼블릭 도메인)이에요.
        </p>
      </main>
      <div className="mt-10"><SiteFooter /></div>
    </div>
  );
}
