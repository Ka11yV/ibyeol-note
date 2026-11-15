import Link from "next/link";
import { PageShell } from "@/components/page-shell";
import { buttonVariants } from "@/components/ui/button";

export default function TarotNotFound() {
  return (
    <PageShell>
      <div className="flex flex-col gap-5 pt-12">
        <h1 className="font-serif text-[28px] leading-snug">이 타로는 열 수 없어요</h1>
        <p className="text-[15px] leading-7 text-secondary-foreground">
          타로 기록은 30일 동안 보관돼요. 기간이 지났거나 링크가 잘려서 복사됐을 수 있어요.
        </p>
        <Link href="/tarot" className={buttonVariants({ size: "lg", className: "h-11 w-fit rounded-full px-6 text-[15px]" })}>새로 뽑기</Link>
      </div>
    </PageShell>
  );
}
