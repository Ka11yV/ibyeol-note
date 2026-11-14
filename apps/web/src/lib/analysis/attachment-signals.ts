/**
 * 대화 전체 통계에서 애착 행동 지표를 뽑아 분석가에게 넘길 문장으로 만든다.
 * AI가 읽는 구간(일부)만으로는 '하지 않은 행동'(회피)이 잘 안 보여서, 전체 대화의 행동 수치를 함께 준다.
 * 수치만 다루며 메시지 원문은 없다.
 */
import type { ChatStats } from "@reconnect/analyzer";

type Who = "나" | "상대";
const WHO: Who[] = ["나", "상대"];
const pct = (x: number) => `${Math.round(x * 100)}%`;

export interface AttachmentSignalLine { who: Who; lean: "anxiety" | "avoidance" | "context"; text: string }

export function attachmentSignals(stats: ChatStats): AttachmentSignalLine[] {
  const p = stats.people as Record<Who, ChatStats["people"][string]>;
  if (!p.나 || !p.상대) return [];
  const out: AttachmentSignalLine[] = [];
  const total = p.나.messages + p.상대.messages;

  for (const who of WHO) {
    const me = p[who];
    const otherWho: Who = who === "나" ? "상대" : "나";
    const other = p[otherWho];
    const share = total ? me.messages / total : 0;
    if (share >= 0.6) out.push({ who, lean: "anxiety", text: `전체 메시지의 ${pct(share)}를 보냄 (연결을 더 많이 추구)` });
    if (me.initiationRate >= 0.6) out.push({ who, lean: "anxiety", text: `대화를 먼저 연 비율 ${pct(me.initiationRate)}` });
    if (me.doubleTextBursts > other.doubleTextBursts * 1.5 && me.doubleTextBursts >= 20) {
      out.push({ who, lean: "anxiety", text: `답 없이 3개 이상 연달아 보낸 묶음 ${me.doubleTextBursts}회 (${otherWho} ${other.doubleTextBursts}회)` });
    }
    if ((me.chaseCount ?? 0) >= 10 && (me.chaseCount ?? 0) > (other.chaseCount ?? 0) * 1.5) {
      out.push({ who, lean: "anxiety", text: `답이 없는데 30분 넘게 지나 다시 보낸 횟수 ${me.chaseCount}회 (${otherWho} ${other.chaseCount ?? 0}회)` });
    }
    if ((me.breakupMentions ?? 0) >= 2) {
      const wb = me.breakupWalkbacks ?? 0;
      out.push({
        who, lean: wb / (me.breakupMentions ?? 1) >= 0.3 ? "anxiety" : "context",
        text: `이별·연락 중단 언급 ${me.breakupMentions}회, 그중 24시간 안에 사과·그리움 등으로 되돌린 경우 ${wb}회`
          + (wb / (me.breakupMentions ?? 1) >= 0.3 ? " → 실제 이별 의사보다 항의 행동일 가능성" : ""),
      });
    }
    if ((me.slowReplyRate ?? 0) >= 0.1 && (me.slowReplyRate ?? 0) > (other.slowReplyRate ?? 0) * 1.5) {
      out.push({ who, lean: "avoidance", text: `대화 중 60분 넘게 걸린 답장 비율 ${pct(me.slowReplyRate ?? 0)} (${otherWho} ${pct(other.slowReplyRate ?? 0)})` });
    }
    if ((me.shortReplyToLongRate ?? 0) >= 0.15 && (me.shortReplyToLongRate ?? 0) > (other.shortReplyToLongRate ?? 0) * 1.3) {
      out.push({ who, lean: "avoidance", text: `${otherWho}의 긴 메시지에 5자 이하로 짧게 답한 비율 ${pct(me.shortReplyToLongRate ?? 0)} (${otherWho} ${pct(other.shortReplyToLongRate ?? 0)})` });
    }
    if (share <= 0.4) out.push({ who, lean: "avoidance", text: `전체 메시지의 ${pct(share)}만 보냄 (${otherWho} 쪽이 더 많이 추구)` });
    if (me.lastWordRate <= 0.4) {
      out.push({ who, lean: "avoidance", text: `대화가 끝날 때 마지막 말을 한 비율 ${pct(me.lastWordRate)} — ${otherWho}의 메시지에 답하지 않은 채 대화가 끝난 경우가 더 많음` });
    }
  }
  return out;
}

export function renderAttachmentSignals(stats: ChatStats): string {
  const lines = attachmentSignals(stats);
  if (!lines.length) return "뚜렷한 차이가 있는 행동 지표 없음";
  const tag = { anxiety: "불안 쪽", avoidance: "회피 쪽", context: "맥락" } as const;
  return lines.map((l) => `- ${l.who} [${tag[l.lean]}] ${l.text}`).join("\n");
}
