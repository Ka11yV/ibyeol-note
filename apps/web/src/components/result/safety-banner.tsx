import { HeartHandshake } from "lucide-react";

/** 자해·자살 관련 표현이 감지되면 리포트와 별개로 상단에 띄운다 (명세 3-4). 번호는 2026-11 기준 확인 */
export function SafetyBanner() {
  return (
    <aside role="note" className="flex gap-3 rounded-xl bg-card p-5 text-[15px] leading-7 ring-1 ring-border">
      <HeartHandshake className="mt-1 size-5 shrink-0 text-primary" strokeWidth={1.5} aria-hidden />
      <div className="flex flex-col gap-1">
        <p className="font-medium">혼자 견디기 힘든 마음이라면, 지금 이야기해 주세요</p>
        <p>
          자살예방상담전화 <a href="tel:109" className="font-medium underline underline-offset-4">109</a> ·
          정신건강위기상담 <a href="tel:15770199" className="font-medium underline underline-offset-4">1577-0199</a> (24시간)
        </p>
        <p className="text-sm text-muted-foreground">위급한 상황이면 119 또는 112로 바로 연락해 주세요.</p>
      </div>
    </aside>
  );
}
