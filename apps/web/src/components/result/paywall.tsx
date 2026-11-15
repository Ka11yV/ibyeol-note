import Link from "next/link";
import { Lock } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";

const LOCKED = [
  "두 사람의 애착 신호와 근거가 된 대화",
  "관계가 식어간 흐름과 갈등 패턴",
  "이별 원인 가설",
  "재회에 대한 솔직한 판단",
  "다음 걸음 계획과 첫 메시지 초안",
];
const LOCKED_REUNITE = [
  "두 사람의 애착 신호와 근거가 된 대화",
  "관계가 식어간 흐름과 갈등 패턴",
  "이별 원인 가설",
  "재회 가능성을 높이는 단계별 전략",
  "상대 성향에 맞춘 첫 메시지 초안",
];

export function Paywall({ id, token, teaser, reuniteMode = false }: { id: string; token: string; teaser: string; reuniteMode?: boolean }) {
  return (
    <section className="flex flex-col gap-5 rounded-xl bg-card p-5 ring-1 ring-border">
      <div className="flex flex-col gap-2">
        <h2 className="flex items-center gap-2 font-serif text-[22px]">
          <Lock className="size-4 text-muted-foreground" strokeWidth={1.5} aria-hidden />
          상세 리포트
        </h2>
        <p className="text-[15px] leading-7">{teaser}</p>
      </div>
      <ul className="flex flex-col gap-2 border-t border-border pt-4 text-[15px] leading-6 text-muted-foreground">
        {(reuniteMode ? LOCKED_REUNITE : LOCKED).map((t) => (
          <li key={t} className="flex items-center gap-2.5">
            <span className="size-1 rounded-full bg-foreground/40" aria-hidden />
            {t}
          </li>
        ))}
      </ul>
      <div className="flex flex-col gap-2">
        <Link
          href={`/checkout/${id}?t=${encodeURIComponent(token)}`}
          className={buttonVariants({ size: "lg", className: "h-12 rounded-full text-base" })}
        >
          상세 리포트 보기
        </Link>
        <p className="text-center text-sm leading-6 text-muted-foreground">
          결제가 확인되면 바로 상세 분석을 시작해요. 1~2분이면 노트가 완성돼요.
          <br />
          분석에 쓸 가린 대화는 결제할 때까지 이 기기에만 24시간 보관돼요.
        </p>
      </div>
    </section>
  );
}
