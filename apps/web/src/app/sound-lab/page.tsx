import type { Metadata } from "next";
import { AppShell } from "@/components/app/app-shell";
import { SoundLab } from "@/components/sound/sound-lab";

export const metadata: Metadata = { title: "재회 주파수 (시험) — 이별노트", robots: { index: false, follow: false } };

export default function SoundLabPage() {
  return (
    <AppShell className="gap-6">
      <div className="flex flex-col gap-2 pt-2">
        <span className="font-hand text-[22px] leading-none text-primary">시험판</span>
        <h1 className="font-serif text-[30px] leading-snug">재회 주파수</h1>
        <p className="text-[15px] text-muted-foreground">사연을 적으면 오늘 밤의 마음에 맞춘 피아노 곡을 이 기기에서 만들어 들려줘요.</p>
      </div>
      <SoundLab />
    </AppShell>
  );
}
