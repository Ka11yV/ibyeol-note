// M7에서 랜딩으로 교체. 지금은 시작 링크와 삭제 완료 안내만.
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";

export default async function Home({ searchParams }: { searchParams: Promise<{ deleted?: string }> }) {
  const { deleted } = await searchParams;
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col items-center justify-center gap-4 px-4 text-center">
      {deleted && <p role="status" className="rounded-xl bg-secondary px-4 py-3 text-sm">분석 결과를 지웠어요.</p>}
      <h1 className="text-2xl font-semibold">다시, 우리</h1>
      <Link href="/analyze" className={buttonVariants({ size: "lg", className: "h-11 rounded-full px-6 text-[15px]" })}>분석 시작</Link>
    </main>
  );
}
