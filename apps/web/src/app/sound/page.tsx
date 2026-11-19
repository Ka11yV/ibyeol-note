import type { Metadata } from "next";
import { AppShell } from "@/components/app/app-shell";
import { SoundLab } from "@/components/sound/sound-lab";

export const metadata: Metadata = {
  title: "재회 주파수 — 이별노트",
  description: "오늘 밤의 사연을 적으면 그 마음에 맞는 아련한 피아노 곡을 골라, 주파수와 빗소리를 얹어 들려줘요.",
  alternates: { canonical: "/sound" },
};

export default function SoundPage() {
  return (
    <AppShell className="gap-6">
      <div className="flex flex-col gap-2 pt-2">
        <h1 className="font-serif text-[30px] leading-snug">재회 주파수</h1>
        <p className="text-[15px] text-muted-foreground">사연을 적으면 오늘 밤의 마음에 맞는 피아노 곡을 골라, 주파수와 빗소리를 얹어 들려줘요.</p>
      </div>
      <SoundLab />
    </AppShell>
  );
}
