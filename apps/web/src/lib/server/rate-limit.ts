import "server-only";
import { createHash } from "node:crypto";
import { decideRateLimit, limitsFromEnv, type RateDecision } from "../analysis/rate-limit-policy";
import { db } from "./supabase";

export function hashIp(ip: string): string {
  const salt = process.env.IP_HASH_SALT;
  if (!salt && process.env.NODE_ENV === "production") throw new Error("IP_HASH_SALT is required in production");
  return createHash("sha256").update(`${salt ?? "dev-salt"}:${ip}`).digest("hex");
}

async function countSince(sinceMs: number, ipHash?: string): Promise<number> {
  let q = db().from("analyses").select("id", { count: "exact", head: true })
    .gte("created_at", new Date(Date.now() - sinceMs).toISOString());
  if (ipHash) q = q.eq("client_ip_hash", ipHash);
  const { count, error } = await q;
  // head 요청은 오류를 숨길 수 있으므로 count가 없으면 실패로 본다 (db:check 교훈)
  if (error || count === null) throw new Error(`rate count failed: ${error?.code ?? "null_count"}`);
  return count;
}

/** 분석 행 개수로 센다. 동시 요청 몇 개가 경계에서 더 통과할 수는 있다 (MVP 허용) */
export async function checkRateLimit(ipHash: string): Promise<RateDecision> {
  const H = 3600_000;
  const [ipLastHour, ipLastDay, globalLastDay] = await Promise.all([
    countSince(H, ipHash), countSince(24 * H, ipHash), countSince(24 * H),
  ]);
  return decideRateLimit({ ipLastHour, ipLastDay, globalLastDay }, limitsFromEnv());
}
