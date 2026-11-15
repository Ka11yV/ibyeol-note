import "server-only";
import { randomInt } from "node:crypto";
import { unseal } from "@reconnect/analyzer";
import { db } from "./supabase";
import { newAccessToken, verifyToken } from "./token";

/**
 * 메일로 대화 보내기 — 일회용 주소 보관함.
 * 대화 파일은 이메일 Worker가 암호화한 상태로만 들어오고(최대 10분), 브라우저가 한 번 가져가면 즉시 지운다.
 * 이 파일은 서버에서 읽거나 분석하지 않는다. 파싱·마스킹은 업로드 방식과 똑같이 브라우저에서 한다.
 */

export const INBOX_TTL_MS = 30 * 60_000;
/** 받은 암호문을 들고 있는 최대 시간 (명세: TTL 10분) */
export const PAYLOAD_TTL_MS = 10 * 60_000;
export const INBOX_PER_IP_PER_HOUR = 5;

const ALPHABET = "abcdefghijkmnpqrstuvwxyz23456789";   // 헷갈리는 글자(l, o, 0, 1) 제외
export const isLocalPart = (s: string) => /^[a-z0-9]{8,16}$/.test(s);

export function inboxDomain(): string | null {
  const d = process.env.INBOX_DOMAIN?.trim().toLowerCase();
  return d && /^[a-z0-9.-]+\.[a-z]{2,}$/.test(d) && d !== "in.example.com" ? d : null;
}

function newLocalPart(): string {
  return Array.from({ length: 10 }, () => ALPHABET[randomInt(ALPHABET.length)]).join("");
}

export type CreateInboxResult =
  | { ok: true; localPart: string; address: string; token: string; expiresAt: string }
  | { ok: false; error: "not_configured" | "rate_limited" };

export async function createInbox(ipHash: string): Promise<CreateInboxResult> {
  const domain = inboxDomain();
  if (!domain) return { ok: false, error: "not_configured" };

  const { count, error: cErr } = await db().from("email_inboxes").select("local_part", { count: "exact", head: true })
    .eq("client_ip_hash", ipHash).gte("created_at", new Date(Date.now() - 3600_000).toISOString());
  if (cErr || count === null) throw new Error(`inbox count failed: ${cErr?.code ?? "null_count"}`);
  if (count >= INBOX_PER_IP_PER_HOUR) return { ok: false, error: "rate_limited" };

  const { token, hash } = newAccessToken();
  const expiresAt = new Date(Date.now() + INBOX_TTL_MS).toISOString();
  for (let attempt = 0; attempt < 3; attempt++) {
    const localPart = newLocalPart();
    const { error } = await db().from("email_inboxes").insert({
      local_part: localPart, token_hash: hash, status: "waiting", expires_at: expiresAt, used: false, client_ip_hash: ipHash,
    });
    if (!error) return { ok: true, localPart, address: `${localPart}@${domain}`, token, expiresAt };
    if (error.code !== "23505") throw new Error(`inbox insert failed: ${error.code}`);   // 주소가 겹치면 다시 뽑는다
  }
  throw new Error("inbox insert failed: collisions");
}

export type InboxStatus = "waiting" | "receiving" | "received" | "consumed" | "failed" | "expired";

interface Row {
  local_part: string; token_hash: string | null; status: string; expires_at: string; received_at: string | null;
  error: string | null; payload: string | null; payload_iv: string | null; file_name: string | null;
}

async function findRow(localPart: string, token: string | null): Promise<Row | null> {
  if (!isLocalPart(localPart)) return null;
  const { data } = await db().from("email_inboxes")
    .select("local_part, token_hash, status, expires_at, received_at, error, payload, payload_iv, file_name")
    .eq("local_part", localPart).maybeSingle();
  if (!data || !data.token_hash || !verifyToken(token, data.token_hash)) return null;
  return data as Row;
}

/** 화면에 보여 줄 상태. 만료·10분 넘은 보관은 여기서 바로 판단한다 */
export function effectiveStatus(row: Pick<Row, "status" | "expires_at" | "received_at">, now = Date.now()): InboxStatus {
  if (row.status === "waiting" && Date.parse(row.expires_at) < now) return "expired";
  if (row.status === "received" && row.received_at && now - Date.parse(row.received_at) > PAYLOAD_TTL_MS) return "expired";
  if (row.status === "receiving" && Date.parse(row.expires_at) + PAYLOAD_TTL_MS < now) return "failed";
  return row.status as InboxStatus;
}

export async function getInboxStatus(localPart: string, token: string | null) {
  const row = await findRow(localPart, token);
  if (!row) return null;
  return { status: effectiveStatus(row), expiresAt: row.expires_at, error: row.status === "failed" ? row.error : null };
}

export type TakeResult =
  | { ok: true; fileName: string; bytes: Uint8Array }
  | { ok: false; error: "not_found" | "not_ready" | "expired" | "gone" };

/**
 * 브라우저가 받은 파일을 가져간다 — 한 번만. 가져가는 순간 암호문을 지운다(consumed).
 * 동시에 두 번 오면 조건부 update로 한 쪽만 성공한다.
 */
export async function takeInbox(localPart: string, token: string | null): Promise<TakeResult> {
  const row = await findRow(localPart, token);
  if (!row) return { ok: false, error: "not_found" };
  const status = effectiveStatus(row);
  if (status === "consumed") return { ok: false, error: "gone" };
  if (status === "expired" || status === "failed") return { ok: false, error: "expired" };
  if (status !== "received" || !row.payload || !row.payload_iv) return { ok: false, error: "not_ready" };

  const { data: taken, error } = await db().from("email_inboxes")
    .update({ status: "consumed", payload: null, payload_iv: null })
    .eq("local_part", localPart).eq("status", "received").select("local_part");
  if (error) throw new Error(`inbox take failed: ${error.code}`);
  if (!taken?.length) return { ok: false, error: "gone" };

  const key = process.env.RAW_ENCRYPTION_KEY;
  if (!key) throw new Error("RAW_ENCRYPTION_KEY 가 비어 있어요.");
  const bytes = await unseal(key, { iv: row.payload_iv, data: row.payload }, localPart);
  return { ok: true, fileName: row.file_name ?? "KakaoTalk_Chat.txt", bytes };
}

// ───────── 이메일 Worker 전용 (서명된 내부 요청) ─────────

/** 메일이 도착하면 주소를 선점한다: 대기 중이고 만료 전인 주소만, 한 번만 */
export async function claimInbox(localPart: string): Promise<boolean> {
  if (!isLocalPart(localPart)) return false;
  const { data, error } = await db().from("email_inboxes")
    .update({ status: "receiving", used: true })
    .eq("local_part", localPart).eq("status", "waiting").gt("expires_at", new Date().toISOString())
    .select("local_part");
  if (error) throw new Error(`inbox claim failed: ${error.code}`);
  return !!data?.length;
}

const MAX_PAYLOAD_CHARS = 30 * 1024 * 1024;   // 20MB 메일의 첨부를 base64로 담을 여유

export async function deliverInbox(localPart: string, fileName: string, iv: string, data: string): Promise<boolean> {
  if (!isLocalPart(localPart) || data.length > MAX_PAYLOAD_CHARS || iv.length > 64) return false;
  const safeName = fileName.replace(/[^\p{L}\p{N} ._()-]/gu, "_").slice(0, 120) || "KakaoTalk_Chat.txt";
  const { data: rows, error } = await db().from("email_inboxes")
    .update({ status: "received", payload: data, payload_iv: iv, file_name: safeName, received_at: new Date().toISOString() })
    .eq("local_part", localPart).eq("status", "receiving").select("local_part");
  if (error) throw new Error(`inbox deliver failed: ${error.code}`);
  return !!rows?.length;
}

const FAIL_REASONS = new Set(["no_attachment", "processing"]);

export async function failInbox(localPart: string, reason: string): Promise<boolean> {
  if (!isLocalPart(localPart)) return false;
  const { data: rows, error } = await db().from("email_inboxes")
    .update({ status: "failed", error: FAIL_REASONS.has(reason) ? reason : "processing", payload: null, payload_iv: null })
    .eq("local_part", localPart).in("status", ["receiving", "received"]).select("local_part");
  if (error) throw new Error(`inbox fail failed: ${error.code}`);
  return !!rows?.length;
}
