/**
 * 곡 위에 얹는 소리: 주파수(바이노럴 비트, 양쪽 귀에 조금 다른 음)와 멀리서 들리는 빗소리.
 * 이 기기에서 실시간으로 만든다. 곡은 <audio>로 따로 틀어서 화면이 꺼져도 곡은 계속 나온다
 * (일부 휴대폰은 화면이 꺼지면 이 얹은 소리만 멈출 수 있다).
 */
import type { Mood } from "./tracks";

const BEAT: Record<Mood, { carrier: number; diff: number }> = {
  longing: { carrier: 196, diff: 6 }, calm: { carrier: 200, diff: 8 }, sleep: { carrier: 174, diff: 3 },
};

export class Overlay {
  private ctx: AudioContext | null = null;
  private nodes: AudioNode[] = [];
  private sources: AudioScheduledSourceNode[] = [];

  start(mood: Mood, opts: { beat: boolean; rain: boolean }) {
    this.stop();
    if (!opts.beat && !opts.rain) return;
    const ctx = (this.ctx ??= new AudioContext());
    void ctx.resume();
    const out = ctx.createGain(); out.gain.setValueAtTime(0, ctx.currentTime); out.gain.linearRampToValueAtTime(1, ctx.currentTime + 3);
    out.connect(ctx.destination); this.nodes.push(out);
    if (opts.beat) {
      const { carrier, diff } = BEAT[mood];
      const merger = ctx.createChannelMerger(2), g = ctx.createGain(); g.gain.value = 0.03;
      [[carrier, 0], [carrier + diff, 1]].forEach(([f, ch]) => {
        const o = ctx.createOscillator(); o.frequency.value = f; o.connect(merger, 0, ch); o.start(); this.sources.push(o);
      });
      merger.connect(g).connect(out); this.nodes.push(merger, g);
    }
    if (opts.rain) {
      const len = ctx.sampleRate * 8, nb = ctx.createBuffer(2, len, ctx.sampleRate);
      for (let c = 0; c < 2; c++) { const d = nb.getChannelData(c); let last = 0; for (let i = 0; i < len; i++) { const w = Math.random() * 2 - 1; last = 0.97 * last + 0.03 * w; d[i] = w * 0.6 + last * 2; } }
      const src = ctx.createBufferSource(); src.buffer = nb; src.loop = true;
      const hp = ctx.createBiquadFilter(); hp.type = "highpass"; hp.frequency.value = 500;
      const lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 3800;
      const g = ctx.createGain(); g.gain.value = 0.02;
      src.connect(hp).connect(lp).connect(g).connect(out); src.start(); this.sources.push(src); this.nodes.push(hp, lp, g);
    }
  }

  pause() { void this.ctx?.suspend(); }
  resume() { void this.ctx?.resume(); }
  stop() {
    for (const s of this.sources) try { s.stop(); } catch { /* 이미 멈춤 */ }
    for (const n of this.nodes) n.disconnect();
    this.sources = []; this.nodes = [];
  }
}
