/**
 * 재회 주파수 (시험판): 실제 그랜드피아노 샘플로 브라우저가 아련한 피아노 곡을 연주하고,
 * 그 아래에 주파수(바이노럴 비트)와 빗소리를 얇게 깐다. 서버를 쓰지 않는다.
 *
 * - 곡은 미리 고른 잔잔한 화음 진행 안에서만 연주한다 (아무 음이나 치지 않게).
 * - 같은 seed면 같은 곡 → '내 곡'이 유지되고, seed를 바꾸면 같은 분위기의 다른 곡.
 * - 화면을 꺼도 계속 들리도록 OfflineAudioContext로 몇 분짜리 파일을 미리 만들어 <audio loop>로 튼다.
 *   끝의 잔향은 앞부분에 겹쳐 붙여(fold) 이음매 없이 반복되게 한다.
 * 피아노 샘플: Salamander Grand Piano V3 (Alexander Holm, CC BY 3.0).
 */

export type Mood = "longing" | "calm" | "sleep";

export interface SoundOptions {
  mood: Mood;
  seed: number;
  rain: boolean;      // 빗소리
  beat: boolean;      // 주파수(바이노럴 비트)
  seconds?: number;   // 반복 한 바퀴 길이
}

export const SAMPLE_BASE = "https://tonejs.github.io/audio/salamander/";
const RATE = 32000;

/* ───────── 곡 설계 ───────── */

interface Chord { bass: number; voice: number[] }
interface MoodSpec {
  label: string; bpm: number; barsPerChord: number; beatHz: number; carrier: number;
  progressions: Chord[][];
  arp: "flow" | "broken" | "sparse";
  melodyChance: number; brightness: number; reverb: number;
}

// 다장조 안의 화음 (MIDI: C4 = 60). 발라드·뉴에이지에서 아련하게 들리는 진행만.
const F = (o = 0): Chord => ({ bass: 41 + o, voice: [57, 60, 64, 69] });        // Fmaj7 느낌 (F A C E)
const G = (o = 0): Chord => ({ bass: 43 + o, voice: [59, 62, 67, 71] });        // G (G B D)
const Em = (o = 0): Chord => ({ bass: 40 + o, voice: [55, 59, 62, 67] });       // Em7
const Am = (o = 0): Chord => ({ bass: 45 + o, voice: [57, 60, 64, 72] });       // Am
const C = (o = 0): Chord => ({ bass: 36 + o, voice: [55, 60, 64, 67] });        // C(add9 느낌은 멜로디로)
const Dm = (o = 0): Chord => ({ bass: 38 + o, voice: [57, 60, 62, 65] });       // Dm7
const CE = (): Chord => ({ bass: 40, voice: [55, 60, 64, 67] });                // C/E

const SPEC: Record<Mood, MoodSpec> = {
  longing: {
    label: "그리움", bpm: 66, barsPerChord: 1, beatHz: 6, carrier: 196,
    progressions: [[F(), G(), Em(), Am()], [Am(), F(), C(), G()], [F(), G(), CE(), Am()]],
    arp: "flow", melodyChance: 0.6, brightness: 0.55, reverb: 0.5,
  },
  calm: {
    label: "불안한 밤", bpm: 58, barsPerChord: 2, beatHz: 8, carrier: 200,
    progressions: [[C(), Am(), F(), G()], [F(), C(), Dm(), G()], [C(), Em(), F(), C()]],
    arp: "broken", melodyChance: 0.45, brightness: 0.5, reverb: 0.45,
  },
  sleep: {
    label: "잠 못 드는 밤", bpm: 50, barsPerChord: 2, beatHz: 3, carrier: 174,
    progressions: [[F(), CE(), Dm(), C()], [Am(), F(), C(), G()]],
    arp: "sparse", melodyChance: 0.3, brightness: 0.4, reverb: 0.6,
  },
};
export const MOOD_LABEL: Record<Mood, string> = { longing: SPEC.longing.label, calm: SPEC.calm.label, sleep: SPEC.sleep.label };

const SCALE = [0, 2, 4, 5, 7, 9, 11];   // 다장조
const inScale = (m: number) => SCALE.includes(((m % 12) + 12) % 12);

function rng(seed: number) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

interface NoteEv { t: number; midi: number; vel: number; dur: number }

/** 곡 악보 만들기: 왼손 베이스 + 아르페지오 + 가끔 높은 멜로디 */
export function compose(mood: Mood, seed: number, seconds: number): { notes: NoteEv[]; length: number } {
  const s = SPEC[mood], r = rng(seed);
  const beat = 60 / s.bpm, bar = beat * 4;
  const prog = s.progressions[Math.floor(r() * s.progressions.length)];
  const cycle = prog.length * s.barsPerChord;
  const bars = Math.max(cycle, Math.round(seconds / bar / cycle) * cycle);
  const notes: NoteEv[] = [];
  const hum = () => (r() - 0.5) * 0.024;
  let mel = 76; // E5에서 시작

  for (let b = 0; b < bars; b++) {
    const ch = prog[Math.floor(b / s.barsPerChord) % prog.length];
    const t0 = b * bar;
    const intro = b < 1 ? 0.75 : 1;      // 첫 마디는 조금 여리게
    // 베이스: 낮은 옥타브 + (가끔) 5도
    notes.push({ t: t0 + hum(), midi: ch.bass, vel: 0.42 * intro, dur: bar * 1.1 });
    if (s.arp !== "sparse" && r() < 0.5) notes.push({ t: t0 + beat * 2 + hum(), midi: ch.bass + 7, vel: 0.28, dur: bar * 0.6 });

    // 아르페지오
    const v = ch.voice;
    if (s.arp === "flow") {
      const pat = [0, 1, 2, 3, 2, 1, 2, 3].map((k, i) => (i === 3 && r() < 0.4 ? v[k] + 12 : v[k]));
      pat.forEach((m, i) => notes.push({ t: t0 + i * beat / 2 + hum(), midi: m, vel: (0.26 + r() * 0.08) * intro, dur: beat * 1.6 }));
    } else if (s.arp === "broken") {
      [0, 2, 1, 3, 0, 2, 1, 3].forEach((k, i) => notes.push({ t: t0 + i * beat / 2 + hum(), midi: v[k], vel: (0.22 + r() * 0.06) * intro, dur: beat * 2 }));
    } else {
      [0, 2].forEach((k, i) => notes.push({ t: t0 + i * beat * 2 + hum(), midi: v[k + (r() < 0.5 ? 1 : 0)], vel: 0.22 * intro, dur: bar }));
    }

    // 멜로디: 박 1·3에서 가끔, 화음 음을 좋아하며 한 걸음씩 움직인다
    for (const at of [0, 2]) {
      if (b === 0 || r() > s.melodyChance) continue;
      const cands: number[] = [];
      for (let m = mel - 4; m <= mel + 4; m++) if (inScale(m) && m >= 69 && m <= 86) cands.push(m);
      const chordPcs = ch.voice.map((x) => x % 12);
      const weighted = cands.flatMap((m) => (chordPcs.includes(m % 12) ? [m, m, m] : [m]));
      mel = weighted[Math.floor(r() * weighted.length)] ?? mel;
      notes.push({ t: t0 + at * beat + 0.02 + hum(), midi: mel, vel: 0.36 + r() * 0.1, dur: beat * (at === 0 ? 2.5 : 1.8) });
    }
  }
  return { notes, length: bars * bar };
}

/* ───────── 피아노 샘플 ───────── */

const NAMES: [string, number][] = [["C", 0], ["Ds", 3], ["Fs", 6], ["A", 9]];
let sampleCache: Promise<Map<number, AudioBuffer>> | null = null;

export function loadPiano(onProgress?: (done: number, total: number) => void): Promise<Map<number, AudioBuffer>> {
  if (sampleCache) return sampleCache;
  const list: [string, number][] = [];
  for (let oct = 1; oct <= 6; oct++) for (const [n, off] of NAMES) list.push([`${n}${oct}`, 12 * (oct + 1) + off]);
  const ctx = new OfflineAudioContext(2, 1, RATE);
  let done = 0;
  sampleCache = Promise.all(list.map(async ([name, midi]) => {
    const res = await fetch(`${SAMPLE_BASE}${name}.mp3`);
    if (!res.ok) throw new Error(`sample ${name}`);
    const buf = await ctx.decodeAudioData(await res.arrayBuffer());
    onProgress?.(++done, list.length);
    return [midi, buf] as const;
  })).then((xs) => new Map(xs)).catch((e) => { sampleCache = null; throw e; });
  return sampleCache;
}

function nearest(samples: Map<number, AudioBuffer>, midi: number): [number, AudioBuffer] {
  let best = -1, d = 1e9;
  for (const k of samples.keys()) if (Math.abs(k - midi) < d) { d = Math.abs(k - midi); best = k; }
  return [best, samples.get(best)!];
}

/* ───────── 렌더링 ───────── */

function impulse(ctx: BaseAudioContext, sec: number, decay: number): AudioBuffer {
  const len = Math.floor(sec * ctx.sampleRate), b = ctx.createBuffer(2, len, ctx.sampleRate);
  for (let c = 0; c < 2; c++) {
    const d = b.getChannelData(c);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay) * (i < ctx.sampleRate * 0.02 ? i / (ctx.sampleRate * 0.02) : 1);
  }
  return b;
}

export async function renderSound(o: SoundOptions, samples: Map<number, AudioBuffer>): Promise<{ wav: Blob; seconds: number }> {
  const s = SPEC[o.mood];
  const { notes, length } = compose(o.mood, o.seed, o.seconds ?? 150);
  const TAIL = 6;
  const ctx = new OfflineAudioContext(2, Math.ceil((length + TAIL) * RATE), RATE);

  const master = ctx.createGain(); master.gain.value = 0.9;
  const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 3;
  master.connect(comp).connect(ctx.destination);

  // 피아노 → 따뜻하게(저역 통과) → 마른 소리 + 긴 잔향
  const piano = ctx.createGain(); piano.gain.value = 1;
  const warm = ctx.createBiquadFilter(); warm.type = "lowpass"; warm.frequency.value = 2500 + s.brightness * 5000; warm.Q.value = 0.3;
  const dry = ctx.createGain(); dry.gain.value = 0.75;
  const wet = ctx.createGain(); wet.gain.value = s.reverb;
  const verb = ctx.createConvolver(); verb.buffer = impulse(ctx, 4.2, 2.6);
  const pre = ctx.createDelay(1); pre.delayTime.value = 0.03;
  piano.connect(warm); warm.connect(dry).connect(master); warm.connect(pre).connect(verb).connect(wet).connect(master);

  for (const n of notes) {
    const [base, buf] = nearest(samples, n.midi);
    const src = ctx.createBufferSource(); src.buffer = buf; src.playbackRate.value = Math.pow(2, (n.midi - base) / 12);
    const g = ctx.createGain();
    const t = Math.max(0, n.t);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(n.vel, t + 0.006);
    g.gain.setTargetAtTime(0, t + n.dur, 0.45);    // 페달을 떼듯 천천히
    src.connect(g).connect(piano);
    src.start(t); src.stop(Math.min(t + n.dur + 3, length + TAIL));
  }

  // 주파수: 왼쪽·오른쪽에 조금 다른 음 (한 바퀴에 정수 번 돌게 맞춰 이음매가 없게)
  if (o.beat) {
    const fl = Math.round(s.carrier * length) / length, fr = Math.round((s.carrier + s.beatHz) * length) / length;
    const merger = ctx.createChannelMerger(2);
    const bg = ctx.createGain(); bg.gain.value = 0.035;
    for (const [f, ch] of [[fl, 0], [fr, 1]] as const) {
      const osc = ctx.createOscillator(); osc.frequency.value = f; osc.connect(merger, 0, ch); osc.start(0); osc.stop(length);
    }
    merger.connect(bg).connect(ctx.destination);
  }

  // 빗소리: 걸러 낸 잡음, 아주 천천히 크기가 오르내림
  if (o.rain) {
    const nb = ctx.createBuffer(2, Math.ceil(length * RATE), RATE);
    for (let c = 0; c < 2; c++) { const d = nb.getChannelData(c); let last = 0; for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; last = 0.97 * last + 0.03 * w; d[i] = w * 0.6 + last * 2; } }
    const src = ctx.createBufferSource(); src.buffer = nb;
    const hp = ctx.createBiquadFilter(); hp.type = "highpass"; hp.frequency.value = 500;
    const lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 3800;
    const g = ctx.createGain(); g.gain.value = 0.006;   // 피아노 뒤에 멀리 들리게 (크기 맞추기로 함께 커지므로 작게)
    src.connect(hp).connect(lp).connect(g).connect(ctx.destination); src.start(0);
  }

  const out = await ctx.startRendering();
  // 잔향 꼬리를 앞에 겹쳐 붙여 이음매 없이 반복
  const L = Math.floor(length * RATE), T = out.length - L;
  const chans = [0, 1].map((c) => { const d = out.getChannelData(c); const a = d.slice(0, L); for (let i = 0; i < T && i < L; i++) a[i] += d[L + i]; return a; });
  // 크기 맞추기: 가장 큰 소리가 0.89가 되게 (최대 8배), 유튜브 음악과 비슷한 크기
  let peak = 0;
  for (const a of chans) for (let i = 0; i < a.length; i++) { const v = Math.abs(a[i]); if (v > peak) peak = v; }
  const gain = peak > 0 ? Math.min(8, 0.89 / peak) : 1;
  for (const a of chans) for (let i = 0; i < a.length; i++) a[i] *= gain;
  return { wav: toWav(chans, RATE), seconds: length };
}

function toWav(ch: Float32Array[], rate: number): Blob {
  const n = ch[0].length, buf = new ArrayBuffer(44 + n * 4), v = new DataView(buf);
  const w = (o: number, s: string) => { for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
  w(0, "RIFF"); v.setUint32(4, 36 + n * 4, true); w(8, "WAVE"); w(12, "fmt "); v.setUint32(16, 16, true);
  v.setUint16(20, 1, true); v.setUint16(22, 2, true); v.setUint32(24, rate, true); v.setUint32(28, rate * 4, true);
  v.setUint16(32, 4, true); v.setUint16(34, 16, true); w(36, "data"); v.setUint32(40, n * 4, true);
  let p = 44;
  for (let i = 0; i < n; i++) for (let c = 0; c < 2; c++) { const x = Math.max(-1, Math.min(1, ch[c][i])); v.setInt16(p, x < 0 ? x * 0x8000 : x * 0x7fff, true); p += 2; }
  return new Blob([buf], { type: "audio/wav" });
}
