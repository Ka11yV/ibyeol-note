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
    <section className="flex flex-col gap-4 rounded-3xl bg-card p-5 ring-1 ring-border">
      <div className="flex items-center gap-2">
        <Lock className="size-4 text-primary" aria-hidden />
        <h2 className="text-lg font-semibold">상세 리포트</h2>
      </div>
      <p className="text-sm leading-relaxed">{teaser}</p>
      <ul className="flex flex-col gap-2 text-sm text-muted-foreground">
        {(reuniteMode ? LOCKED_REUNITE : LOCKED).map((t) => (
          <li key={t} className="flex items-center gap-2">
            <span className="size-1.5 rounded-full bg-primary/60" aria-hidden />
            {t}
          </li>
        ))}
      </ul>
      <Link
        href={`/checkout/${id}?t=${encodeURIComponent(token)}`}
        className={buttonVariants({ size: "lg", className: "h-12 rounded-full text-base" })}
      >
        상세 리포트 보기
      </Link>
      <p className="text-center text-xs text-muted-foreground">
        리포트는 이미 만들어져 있어서 결제 후 바로 볼 수 있어요.
      </p>
    </section>
  );
}
