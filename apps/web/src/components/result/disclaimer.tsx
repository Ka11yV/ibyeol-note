import { Info } from "lucide-react";

/** 임상 진단이 아니라는 고지 — 리포트 상단과 하단 (명세 3-4) */
export function Disclaimer({ position }: { position: "top" | "bottom" }) {
  return (
    <p className="flex gap-2.5 border-t border-border pt-4 text-sm leading-6 text-muted-foreground">
      <Info className="mt-1 size-4 shrink-0" strokeWidth={1.5} aria-hidden />
      {position === "top"
        ? "애착유형은 임상 진단이 아니에요. 주고받은 대화에서 보이는 경향을 정리한 것이라, 대화 밖의 사정은 담기지 않아요."
        : "이 결과는 진단이나 상담을 대신하지 않아요. 마음이 많이 힘들다면 가까운 사람이나 전문가와 이야기해 보세요."}
    </p>
  );
}
