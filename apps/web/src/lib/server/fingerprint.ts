import "server-only";
import { createHmac } from "node:crypto";
import type { AnalyzeRequest } from "../analysis/schema";

/**
 * 대화 지문: 같은 대화(같은 '나' 선택)를 다시 올리면 새로 분석하지 않고 이전 결과로 보낸다.
 * 브라우저가 보낸 가린 대화(통계 + 구간)를 그대로 쓰고, 서버 비밀값으로 HMAC 한다 → 원문으로 되돌릴 수 없고, 다른 서비스의 해시와도 맞춰 볼 수 없다.
 * 화자가 '나/상대'로 들어가므로, 같은 파일을 가진 상대가 자기 쪽을 '나'로 골라 올리면 지문이 달라진다.
 * 사용자의 상황 입력(userContext)은 넣지 않는다 — 같은 대화에 이유만 바꿔 다시 뽑아 보는 것도 같은 결과로.
 */
export function chatFingerprint(req: Pick<AnalyzeRequest, "stats" | "segments">): string {
  const secret = process.env.IP_HASH_SALT;
  if (!secret && process.env.NODE_ENV === "production") throw new Error("IP_HASH_SALT is required in production");
  const canonical = JSON.stringify({
    range: req.stats.range,
    total: req.stats.totalMessages,
    segments: req.segments.map((s) => s.messages.map((m) => [m.ts, m.sender, m.text])),
  });
  return createHmac("sha256", `chat-fingerprint:${secret ?? "dev-salt"}`).update(canonical).digest("hex");
}
