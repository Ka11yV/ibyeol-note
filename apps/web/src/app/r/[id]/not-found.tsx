import Link from "next/link";
import { PageShell } from "@/components/page-shell";
import { buttonVariants } from "@/components/ui/button";

/** 결과 링크가 열리지 않을 때: 이유와 다시 보는 방법 */
export default function ResultNotFound() {
  return (
    <PageShell>
      <div className="flex flex-col gap-5 pt-12">
        <h1 className="font-serif text-[28px] leading-snug">이 결과는 열 수 없어요</h1>
        <ul className="flex flex-col gap-2 text-[15px] leading-7 text-secondary-foreground">
          <li>· 결과를 지웠거나, 만든 지 90일이 지나 자동으로 지워졌을 수 있어요.</li>
          <li>· 같은 대화를 다시 올렸다면 새 링크가 만들어지고 예전 링크는 닫혀요. 같은 대화를 다시 올리면 결과를 다시 열 수 있어요(새로 분석하지 않아요).</li>
          <li>· 링크가 잘려서 복사됐을 수도 있어요.</li>
        </ul>
        <div className="flex flex-wrap gap-3">
          <Link href="/analyze" className={buttonVariants({ size: "lg", className: "h-11 rounded-full px-6 text-[15px]" })}>대화 다시 올리기</Link>
          <Link href="/" className={buttonVariants({ size: "lg", variant: "outline", className: "h-11 rounded-full px-6 text-[15px]" })}>처음으로</Link>
        </div>
      </div>
    </PageShell>
  );
}
