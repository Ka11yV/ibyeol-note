"use client";
/** 재회 주파수 시험 화면: 분위기 셋을 직접 만들어 들어 본다 (사연 입력은 아직 없음) */
import { useEffect, useRef, useState } from "react";
import { Headphones, Loader2, RefreshCw } from "lucide-react";
import { loadPiano, MOOD_LABEL, renderSound, type Mood } from "@/lib/sound/piano-engine";
import { cn } from "@/lib/utils";

const MOODS: { mood: Mood; desc: string }[] = [
  { mood: "longing", desc: "보고 싶은 마음이 큰 밤 · 느린 단조, 흐르는 아르페지오" },
  { mood: "calm", desc: "연락하고 싶어 불안한 밤 · 따뜻한 화음, 일정한 리듬" },
  { mood: "sleep", desc: "곱씹느라 잠이 안 오는 밤 · 아주 느리고 성긴 음" },
];

export function SoundLab() {
  const [mood, setMood] = useState<Mood>("longing");
  const [seed, setSeed] = useState(1);
  const [rain, setRain] = useState(true);
  const [beat, setBeat] = useState(true);
  const [state, setState] = useState<"idle" | "loading" | "rendering" | "ready" | "error">("idle");
  const [progress, setProgress] = useState("");
  const [url, setUrl] = useState<string | null>(null);
  const audio = useRef<HTMLAudioElement>(null);

  useEffect(() => () => { if (url) URL.revokeObjectURL(url); }, [url]);

  async function make(next?: { mood?: Mood; seed?: number; rain?: boolean; beat?: boolean }) {
    const o = { mood, seed, rain, beat, ...next };
    setMood(o.mood); setSeed(o.seed); setRain(o.rain); setBeat(o.beat);
    try {
      setState("loading");
      const samples = await loadPiano((d, t) => setProgress(`피아노 소리 불러오는 중 ${d}/${t}`));
      setState("rendering"); setProgress("곡을 만드는 중");
      const t0 = performance.now();
      const { wav, seconds } = await renderSound(o, samples);
      setProgress(`${Math.round(seconds)}초짜리 곡 · 만드는 데 ${((performance.now() - t0) / 1000).toFixed(1)}초`);
      const u = URL.createObjectURL(wav);
      setUrl(u); setState("ready");
      requestAnimationFrame(() => { audio.current?.play().catch(() => {}); });
      if ("mediaSession" in navigator) navigator.mediaSession.metadata = new MediaMetadata({ title: `재회 주파수 · ${MOOD_LABEL[o.mood]}`, artist: "이별노트" });
    } catch {
      setState("error"); setProgress("소리를 만들지 못했어요. 새로고침 후 다시 해 주세요.");
    }
  }

  const busy = state === "loading" || state === "rendering";
  return (
    <div className="flex flex-col gap-6">
      <p className="flex items-center gap-2 rounded-xl bg-muted/70 px-4 py-3 text-sm"><Headphones className="size-4 shrink-0" aria-hidden />이어폰으로 들어야 주파수가 제대로 들려요.</p>

      <ul className="flex flex-col gap-3">
        {MOODS.map((m) => (
          <li key={m.mood}>
            <button type="button" disabled={busy} onClick={() => make({ mood: m.mood, seed: 1 })}
              className={cn("flex w-full flex-col gap-1 rounded-xl bg-card p-4 text-left ring-1 ring-border transition-colors hover:bg-muted/60 disabled:opacity-60",
                mood === m.mood && state !== "idle" && "ring-2 ring-primary")}>
              <span className="font-serif text-lg">{MOOD_LABEL[m.mood]}</span>
              <span className="text-sm text-muted-foreground">{m.desc}</span>
            </button>
          </li>
        ))}
      </ul>

      <div className="flex flex-wrap items-center gap-2 text-sm">
        <Toggle on={rain} disabled={busy} onClick={() => make({ rain: !rain })}>빗소리</Toggle>
        <Toggle on={beat} disabled={busy} onClick={() => make({ beat: !beat })}>주파수</Toggle>
        <button type="button" disabled={busy || state === "idle"} onClick={() => make({ seed: seed + 1 })}
          className="flex items-center gap-1 rounded-full px-3 py-1.5 ring-1 ring-border hover:bg-muted disabled:opacity-50">
          <RefreshCw className="size-3.5" aria-hidden />같은 분위기 다른 곡
        </button>
      </div>

      {(busy || progress) && (
        <p className="flex items-center gap-2 text-sm text-muted-foreground" aria-live="polite">
          {busy && <Loader2 className="size-4 animate-spin" aria-hidden />}{progress}
        </p>
      )}
      {url && <audio ref={audio} src={url} controls loop className="w-full" />}

      <p className="text-xs leading-5 text-muted-foreground">
        시험판이에요. 곡 번호 {seed} · 피아노 소리: Salamander Grand Piano (Alexander Holm, CC BY 3.0).
        이 소리가 그 사람의 마음을 바꾸지는 않아요. 오늘 밤 내 마음을 가라앉히기 위한 소리예요.
      </p>
    </div>
  );
}

function Toggle({ on, onClick, disabled, children }: { on: boolean; onClick: () => void; disabled?: boolean; children: React.ReactNode }) {
  return (
    <button type="button" aria-pressed={on} disabled={disabled} onClick={onClick}
      className={cn("rounded-full px-3 py-1.5 ring-1 disabled:opacity-50", on ? "bg-foreground text-background ring-foreground" : "ring-border hover:bg-muted")}>
      {children} {on ? "켜짐" : "꺼짐"}
    </button>
  );
}
