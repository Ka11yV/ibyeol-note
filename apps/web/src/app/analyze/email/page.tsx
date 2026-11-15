// M6에서 구현. 지금은 선택지가 비활성화되어 있어 직접 들어온 경우만 안내한다.
import Link from "next/link";
import { PageShell } from "@/components/page-shell";
import { buttonVariants } from "@/components/ui/button";

export default function EmailPage() {
  return (
    <PageShell>
      <div className="flex flex-col items-center gap-4 pt-16 text-center">
        <h1 className="font-serif text-[28px] leading-snug">메일로 보내기는 준비 중이에요</h1>
        <p className="text-sm text-muted-foreground">지금은 파일로 올려 주세요.</p>
        <Link href="/analyze/upload" className={buttonVariants({ size: "lg", className: "h-11 rounded-full px-6 text-[15px]" })}>파일로 올리기</Link>
      </div>
    </PageShell>
  );
}
