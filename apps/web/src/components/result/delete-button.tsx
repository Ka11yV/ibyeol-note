"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Loader2, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { clearPendingPayload } from "@/lib/pending-payload";
import { removeRecent } from "@/lib/recent";

/** "지금 삭제" — 브라우저 confirm 대신 화면 안에서 한 번 더 확인 */
export function DeleteButton({ id, token, expiresAt }: { id: string; token: string; expiresAt: string }) {
  const router = useRouter();
  const [stage, setStage] = useState<"idle" | "confirm" | "deleting" | "error">("idle");

  async function remove() {
    setStage("deleting");
    const res = await fetch(`/api/analyses/${id}?t=${encodeURIComponent(token)}`, { method: "DELETE" }).catch(() => null);
    if (res && (res.status === 204 || res.status === 404)) {
      removeRecent(id);
      clearPendingPayload(id);
      router.replace("/?deleted=1");
    } else {
      setStage("error");
    }
  }

  const until = new Date(expiresAt).toLocaleDateString("ko-KR", { timeZone: "Asia/Seoul", month: "long", day: "numeric" });

  return (
    <section className="flex flex-col items-center gap-3 pt-2 text-center">
      <p className="text-sm text-muted-foreground">이 결과는 {until}에 자동으로 지워져요.</p>
      {stage === "idle" && (
        <Button variant="ghost" className="text-muted-foreground" onClick={() => setStage("confirm")}>
          <Trash2 aria-hidden /> 지금 삭제하기
        </Button>
      )}
      {(stage === "confirm" || stage === "deleting" || stage === "error") && (
        <div className="flex w-full flex-col gap-4 rounded-xl bg-card p-5 text-left ring-1 ring-border" role="alertdialog" aria-label="삭제 확인">
          <p className="text-[15px] leading-7">
            결과와 결제 기록이 모두 지워지고 <b>되돌릴 수 없어요.</b> 결제하셨다면 상세 리포트도 다시 볼 수 없어요.
          </p>
          {stage === "error" && <p className="text-sm text-destructive">삭제하지 못했어요. 다시 시도해 주세요.</p>}
          <div className="flex gap-2">
            <Button variant="outline" className="h-11 flex-1 rounded-lg" disabled={stage === "deleting"} onClick={() => setStage("idle")}>
              취소
            </Button>
            <Button variant="destructive" className="h-11 flex-1 rounded-lg" disabled={stage === "deleting"} onClick={remove}>
              {stage === "deleting" ? <Loader2 className="animate-spin" aria-hidden /> : <Trash2 aria-hidden />}
              삭제
            </Button>
          </div>
        </div>
      )}
    </section>
  );
}
