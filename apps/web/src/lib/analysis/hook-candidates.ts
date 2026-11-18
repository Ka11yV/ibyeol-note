/**
 * 2장 후보: 사용자가 밤에 곱씹었을 '상대의 말'을 기계적으로 먼저 찾는다 (AI는 이 중에서 고른다).
 * 근거는 대화에 실제로 있는 사실만: 그 말 뒤의 침묵, 내 긴 말에 돌아온 짧은 답, 결론을 미루거나 감정을 접은 말, 대화의 마지막 말.
 * 서버에 이미 온 가린 전사본만 쓴다 (새로 저장하는 것 없음).
 */
import type { TranscriptMessage } from "./transcript";

export interface HookCandidate { id: string; why: string; score: number }

const HOUR = 3_600_000;
const DEFER = /나중에|생각해\s?볼게|생각\s?좀|모르겠|그만하자|그만\s?하자|알아서\s?해|됐어|됐다|괜찮아|미안해?|피곤|바빠|시간을?\s?갖|거리를?|혼자\s?있|지쳤|힘들어|그래\s?그럼|마음대로|잘\s?지내/;
const FILLER = /^[ㅋㅎㅠㅜ.!?~\s]*$/;

const t = (ts: string) => Date.parse(ts.length <= 19 ? `${ts}+09:00` : ts);
function gapLabel(ms: number): string {
  const h = ms / HOUR;
  return h >= 48 ? `${Math.round(h / 24)}일` : `${Math.round(h)}시간`;
}

export function findHookCandidates(msgs: TranscriptMessage[], max = 8): HookCandidate[] {
  const out = new Map<string, HookCandidate>();
  const add = (m: TranscriptMessage, why: string, score: number) => {
    const c = out.get(m.id);
    if (c) { c.why += ` · ${why}`; c.score += score; } else out.set(m.id, { id: m.id, why, score });
  };
  let lastPartner: TranscriptMessage | null = null;
  for (let i = 0; i < msgs.length; i++) {
    const m = msgs[i];
    if (m.sender !== "상대" || m.kind !== "text" || FILLER.test(m.text)) continue;
    lastPartner = m;
    const next = msgs[i + 1];
    // 그 말 뒤로 대화가 멈춤 (같은 구간 안에서 12시간 이상)
    if (next && next.segment === m.segment) {
      const gap = t(next.ts) - t(m.ts);
      if (gap >= 12 * HOUR) add(m, `이 말 뒤로 ${gapLabel(gap)} 동안 대화가 멈춤`, Math.min(4, 1 + gap / (24 * HOUR)));
    }
    // 내 긴 말에 돌아온 짧은 답
    const prev = msgs[i - 1];
    if (prev && prev.sender === "나" && prev.kind === "text" && prev.text.length >= 40 && m.text.length <= 8) {
      add(m, "내 긴 말에 돌아온 짧은 답", 2.5);
    }
    // 결론을 미루거나 감정을 접은 말
    if (DEFER.test(m.text) && m.text.length <= 60) add(m, "결론을 미루거나 마음을 접은 듯한 말", 2);
  }
  if (lastPartner) add(lastPartner, "이 대화에서 그 사람의 마지막 말", 3);
  return [...out.values()].sort((a, b) => b.score - a.score).slice(0, max);
}

export function renderHookCandidates(c: HookCandidate[]): string {
  return c.length ? c.map((x) => `${x.id}: ${x.why}`).join("\n") : "(뚜렷한 후보 없음 — 전사본에서 직접 고릅니다)";
}
