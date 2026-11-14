/**
 * 분석용 전사본: 보낸 구간의 메시지에 m1, m2… 번호를 붙인다.
 * AI는 근거를 번호로만 가리키고, 서버가 번호를 실제 문장으로 바꾼다.
 */
import type { Code } from "./codes";
import type { SegmentInput } from "./schema";

export interface TranscriptMessage {
  id: string;
  segment: number;      // 몇 번째 구간인지 (구간 경계를 넘는 반응은 세지 않기 위해)
  segmentLabel: string;
  ts: string;
  sender: "나" | "상대";
  text: string;
  kind: string;
}

export function buildTranscript(segments: SegmentInput[]): TranscriptMessage[] {
  let n = 0;
  return segments.flatMap((seg, si) =>
    seg.messages.map((m) => ({
      id: `m${++n}`, segment: si, segmentLabel: seg.label, ts: m.ts, sender: m.sender, text: m.text, kind: m.kind,
    })),
  );
}

const fmtTs = (ts: string) => ts.slice(0, 16).replace("T", " ");

/** 프롬프트용 텍스트. codes가 있으면 각 줄 끝에 ⟨코드⟩를 붙인다 */
export function renderTranscript(msgs: TranscriptMessage[], codes?: Map<string, Code[]>): string {
  const out: string[] = [];
  let seg = -1;
  for (const m of msgs) {
    if (m.segment !== seg) {
      seg = m.segment;
      out.push(`${out.length ? "\n" : ""}[${m.segmentLabel}]`);
    }
    const body = m.kind === "text" ? m.text.replace(/\n/g, " / ") : `(${m.text})`;
    const c = codes?.get(m.id);
    out.push(`${m.id} ${fmtTs(m.ts)} ${m.sender}: ${body}${c?.length ? `  ⟨${c.join(", ")}⟩` : ""}`);
  }
  return out.join("\n");
}
