"use client";
/**
 * 재회 주파수 (시험판): 사연을 적으면 오늘 밤의 마음을 읽어, 그 마음에 맞는 실제 피아노 곡 셋을 미리 들려주고 고르게 한다.
 * - 곡: 저작권 걱정 없는 실제 연주 (lib/sound/tracks). 그 위에 주파수·빗소리를 이 기기에서 얹는다.
 * - 사연은 이 기기에서 이름·연락처를 가린 뒤 보내고, 서버는 저장하지 않는다. 같은 사연이면 같은 곡.
 * - 마음에 안 들면: 셋 중 고르기 + '다른 곡' + 빗소리·주파수 켜고 끄기.
 */
import { useEffect, useRef, useState } from "react";
import { Headphones, Loader2, Pause, Play, RefreshCw } from "lucide-react";
import { detectSelfHarm, maskText } from "@reconnect/analyzer";
import { storySeed, type StoryOutputT } from "@/lib/sound/story";
import { MOOD_LABEL, pickTracks, trackSrc, tracksFor, type Track } from "@/lib/sound/tracks";
import { Overlay } from "@/lib/sound/overlay";
import { cn } from "@/lib/utils";

type Option = { track: Track; label: string };
const PREVIEW_SEC = 20;

export function SoundLab() {
  const [story, setStory] = useState("");
  const [phase, setPhase] = useState<"write" | "reading" | "pick" | "playing">("write");
  const [error, setError] = useState<string | null>(null);
  const [crisis, setCrisis] = useState(false);
  const [read, setRead] = useState<StoryOutputT | null>(null);
  const [options, setOptions] = useState<Option[]>([]);
  const [chosen, setChosen] = useState<Track | null>(null);
  const [rain, setRain] = useState(true);
  const [beat, setBeat] = useState(true);
  const [previewing, setPreviewing] = useState<number | null>(null);
  const [line, setLine] = useState(0);
  const preview = useRef<HTMLAudioElement>(null);
  const player = useRef<HTMLAudioElement>(null);
  const overlay = useRef<Overlay | null>(null);
  const previewTimer = useRef<number | undefined>(undefined);

  useEffect(() => {
    if (phase !== "playing" || !read) return;
    const t = setInterval(() => setLine((l) => (l + 1) % read.lines.length), 20000);
    return () => clearInterval(t);
  }, [phase, read]);
  useEffect(() => () => overlay.current?.stop(), []);

  async function submit() {
    setError(null);
    const masked = maskText(story.trim()).slice(0, 800);
    setCrisis(detectSelfHarm([masked]));
    setPhase("reading");
    try {
      const res = await fetch("/api/sound", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ story: masked }) });
      if (!res.ok) throw new Error(res.status === 429 ? "오늘은 여기까지 만들 수 있어요. 내일 다시 와 주세요." : "사연을 읽지 못했어요. 잠시 뒤 다시 해 주세요.");
      const r = (await res.json()) as StoryOutputT;
      setRead(r);
      setOptions(pickTracks(r.mood, storySeed(masked)));
      setPhase("pick");
    } catch (e) {
      setError((e as Error).message); setPhase("write");
    }
  }

  function stopPreview() {
    preview.current?.pause(); window.clearTimeout(previewTimer.current); setPreviewing(null);
  }

  async function playPreview(i: number) {
    const a = preview.current;
    if (!a) return;
    if (previewing === i) { stopPreview(); return; }
    stopPreview();
    a.src = trackSrc(options[i].track);
    a.currentTime = 0;
    try {
      await a.play();
      // 곡의 앞부분은 조용한 경우가 많아, 조금 들어간 곳부터 20초
      if (a.duration > 60) a.currentTime = Math.min(30, a.duration * 0.15);
      setPreviewing(i);
      previewTimer.current = window.setTimeout(stopPreview, PREVIEW_SEC * 1000);
    } catch { setError("미리듣기를 틀지 못했어요."); }
  }

  function choose(t: Track) {
    stopPreview();
    setChosen(t); setPhase("playing"); setLine(0);
    requestAnimationFrame(() => {
      const a = player.current;
      if (!a) return;
      a.src = trackSrc(t); a.currentTime = 0;
      a.play().catch(() => {});
    });
    if ("mediaSession" in navigator && read) navigator.mediaSession.metadata = new MediaMetadata({ title: read.title, artist: `이별노트 · 재회 주파수 · ${t.artist}` });
  }

  function setLayers(next: { rain?: boolean; beat?: boolean }) {
    const r2 = next.rain ?? rain, b2 = next.beat ?? beat;
    setRain(r2); setBeat(b2);
    if (chosen && player.current && !player.current.paused) (overlay.current ??= new Overlay()).start(chosen.mood, { rain: r2, beat: b2 });
  }

  function nextTrack() {
    if (!chosen) return;
    const list = tracksFor(chosen.mood);
    choose(list[(list.findIndex((t) => t.id === chosen.id) + 1) % list.length]);
  }

  return (
    <div className="flex flex-col gap-6">
      <p className="flex items-center gap-2 rounded-xl bg-muted/70 px-4 py-3 text-sm"><Headphones className="size-4 shrink-0" aria-hidden />이어폰으로 들어야 주파수가 제대로 들려요.</p>

      {crisis && (
        <p className="rounded-xl bg-[oklch(0.95_0.03_20)] px-4 py-3 text-sm leading-6">
          많이 힘든 밤이라면 혼자 버티지 마세요. 자살예방상담전화 <b>109</b>, 정신건강위기상담전화 <b>1577-0199</b>에서 24시간 이야기를 들어 줘요.
        </p>
      )}

      {(phase === "write" || phase === "reading") && (
        <div className="flex flex-col gap-3">
          <label htmlFor="story" className="font-serif text-xl">오늘 밤, 어떤 마음인가요?</label>
          <textarea id="story" value={story} onChange={(e) => setStory(e.target.value)} rows={6} maxLength={800}
            placeholder="어떤 이별이었는지, 지금 무엇이 가장 맴도는지 편하게 적어 주세요. 예) 3년 만난 사람이 '잘 지내'라고 하고 연락이 끊겼어요. 그 말이 자꾸 생각나서 잠이 안 와요."
            className="w-full resize-none rounded-xl bg-card p-4 text-[15px] leading-7 ring-1 ring-border outline-none focus-visible:ring-2 focus-visible:ring-ring" />
          <button type="button" disabled={story.trim().length < 10 || phase === "reading"} onClick={submit}
            className="flex h-12 items-center justify-center gap-2 rounded-full bg-foreground text-[15px] text-background disabled:opacity-40">
            {phase === "reading" ? <><Loader2 className="size-4 animate-spin" aria-hidden />사연을 읽는 중</> : "내 사연으로 곡 고르기"}
          </button>
          <p className="text-xs text-muted-foreground">이름·연락처는 이 기기에서 가린 뒤 읽고, 사연은 저장하지 않아요.</p>
        </div>
      )}

      {phase === "pick" && read && (
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-1">
            <span className="font-hand text-[22px] leading-none text-primary">{MOOD_LABEL[read.mood]}을 위한 곡</span>
            <h2 className="font-serif text-[24px] leading-snug">{read.title}</h2>
            <p className="text-sm text-muted-foreground">세 곡을 20초씩 미리 들어 보고, 마음에 드는 곡을 골라요.</p>
          </div>
          <ul className="flex flex-col gap-3">
            {options.map((o, i) => (
              <li key={o.track.id} className="flex items-center gap-3 rounded-xl bg-card p-4 ring-1 ring-border">
                <button type="button" onClick={() => playPreview(i)} aria-label={previewing === i ? "멈춤" : "미리듣기"}
                  className={cn("flex size-11 shrink-0 items-center justify-center rounded-full", previewing === i ? "bg-primary text-primary-foreground" : "bg-muted")}>
                  {previewing === i ? <Pause className="size-4" aria-hidden /> : <Play className="size-4" aria-hidden />}
                </button>
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="text-[15px]">{o.label}</span>
                  <span className="truncate text-xs text-muted-foreground">{o.track.title} · {o.track.artist}</span>
                </span>
                <button type="button" onClick={() => choose(o.track)} className="shrink-0 rounded-full bg-foreground px-4 py-2 text-sm text-background">고르기</button>
              </li>
            ))}
          </ul>
          <audio ref={preview} preload="none" className="hidden" />
        </div>
      )}

      {phase === "playing" && read && chosen && (
        <div className="flex flex-col gap-5">
          <div className="paper relative flex min-h-[220px] flex-col justify-center gap-4 rounded-[4px] py-8 pl-[calc(var(--margin-x)+16px)] pr-6">
            <span className="tape" aria-hidden />
            <span className="font-hand text-[22px] leading-none text-primary">{MOOD_LABEL[chosen.mood]}을 위한 곡</span>
            <h2 className="font-serif text-[24px] leading-snug">{read.title}</h2>
            <p key={line} className="animate-in fade-in text-[17px] leading-8 text-secondary-foreground duration-1000">{read.lines[line]}</p>
          </div>
          <audio ref={player} controls loop className="w-full"
            onPlay={() => (overlay.current ??= new Overlay()).start(chosen.mood, { rain, beat })}
            onPause={() => overlay.current?.stop()} />
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <Toggle on={rain} onClick={() => setLayers({ rain: !rain })}>빗소리</Toggle>
            <Toggle on={beat} onClick={() => setLayers({ beat: !beat })}>주파수</Toggle>
            <button type="button" onClick={nextTrack} className="flex items-center gap-1 rounded-full px-3 py-1.5 ring-1 ring-border hover:bg-muted">
              <RefreshCw className="size-3.5" aria-hidden />다른 곡
            </button>
            <button type="button" onClick={() => { player.current?.pause(); setPhase("pick"); }}
              className="rounded-full px-3 py-1.5 text-muted-foreground underline-offset-4 hover:underline">다시 고르기</button>
          </div>
          <p className="text-xs leading-5 text-muted-foreground">
            지금 곡: {chosen.credit}{chosen.license.startsWith("CC BY") && <> (<a href={chosen.licenseUrl} target="_blank" rel="noreferrer" className="underline">라이선스</a>)</>}.
            이별노트가 주파수와 빗소리를 얹어 틀어요.
          </p>
        </div>
      )}

      {error && <p className="text-sm text-destructive" role="alert">{error}</p>}

      <p className="text-xs leading-5 text-muted-foreground">
        시험판이에요. 이 곡이 그 사람의 마음을 바꾸지는 않아요. 오늘 밤 내 마음을 가라앉히기 위한 곡이에요.
      </p>
    </div>
  );
}

function Toggle({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button type="button" aria-pressed={on} onClick={onClick}
      className={cn("rounded-full px-3 py-1.5 ring-1", on ? "bg-foreground text-background ring-foreground" : "ring-border hover:bg-muted")}>
      {children} {on ? "켜짐" : "꺼짐"}
    </button>
  );
}
