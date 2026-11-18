/**
 * 사이트에 띄운 후기 (어드민에서 고른 것만). 문장은 받은 그대로 보여 주고 고치지 않는다.
 * 대가를 받은 후기는 카드마다 밝힌다: 무료로 받은 결과(체험단), 후기 작성 쿠폰.
 * 후기가 적을 때는 별점 평균을 보여 주지 않는다 (1~2명 평균은 오히려 믿음을 깎는다).
 */
import type { ShownReview } from "@/lib/server/reviews";
import { cn } from "@/lib/utils";

const disclose = (r: ShownReview, product: string) =>
  [r.tester && `체험단 후기 · ${product}를 무료로 받고 썼어요`, r.coupon && "후기를 쓰고 쿠폰을 받았어요"].filter(Boolean).join(" · ");

export function ReviewQuotes({ reviews, title, product = "리포트", max = 3, className }: {
  reviews: ShownReview[]; title: string; product?: string; max?: number; className?: string;
}) {
  const list = reviews.slice(0, max);
  if (!list.length) return null;
  return (
    <section aria-label={title} className={cn("flex flex-col gap-3", className)}>
      <h2 className="font-hand text-[24px] leading-none text-primary">{title}</h2>
      <ul className="flex flex-col gap-3">
        {list.map((r, i) => {
          const note = disclose(r, product);
          return (
            <li key={i} className="flex flex-col gap-2 rounded-xl bg-card p-4 ring-1 ring-border">
              <span className="text-[13px] tracking-wide text-primary" aria-label={`별점 ${r.rating}점`}>
                {"★".repeat(r.rating)}<span className="text-muted-foreground/40">{"★".repeat(5 - r.rating)}</span>
              </span>
              <blockquote className="whitespace-pre-wrap text-[15px] leading-7">&ldquo;{r.comment}&rdquo;</blockquote>
              {note && <span className="text-xs text-muted-foreground">{note}</span>}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
