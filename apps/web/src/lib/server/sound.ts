import "server-only";
/**
 * 재회 주파수: 사연 → 곡 설정. 사연은 저장하지도 로그에 남기지도 않는다.
 * 남용 방지: IP(해시)당 하루 20번 (메모리, 서버를 다시 띄우면 초기화).
 */
import { parseJson } from "@/lib/analysis/generate";
import { SUMMARY_MODEL_DEFAULT } from "@/lib/analysis/generate";
import { buildSoundInput, SOUND_SYSTEM_PROMPT } from "@/prompts/sound";
import { StoryOutput, type StoryOutputT } from "@/lib/sound/story";
import { serverCaller } from "./llm-usage";

const PER_DAY = 20;
const hits = new Map<string, { day: string; n: number }>();
const today = () => new Date(Date.now() + 9 * 3_600_000).toISOString().slice(0, 10);

export async function readStory(story: string, ipHash: string, owner: boolean): Promise<{ ok: true; value: StoryOutputT } | { ok: false; error: "rate_limited" | "failed" }> {
  if (!owner) {
    const d = today(), h = hits.get(ipHash);
    const n = h && h.day === d ? h.n : 0;
    if (n >= PER_DAY) return { ok: false, error: "rate_limited" };
    hits.set(ipHash, { day: d, n: n + 1 });
    if (hits.size > 5000) hits.clear();
  }
  const call = serverCaller();
  for (let attempt = 0; attempt < 2; attempt++) {
    const res = await call({
      system: SOUND_SYSTEM_PROMPT, schemaName: "sound_story", schema: StoryOutput,
      turns: [{ role: "user", content: buildSoundInput(story) }], effort: "low",
      model: process.env.OPENAI_SUMMARY_MODEL || SUMMARY_MODEL_DEFAULT,
    });
    if (!res.ok) continue;
    const p = parseJson(StoryOutput, res.text);
    if (p.ok) return { ok: true, value: p.value };
  }
  return { ok: false, error: "failed" };
}
