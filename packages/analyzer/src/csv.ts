/**
 * 카카오톡 PC/Mac 내보내기(.csv) 파서
 * 형식: 헤더 "Date,User,Message", 날짜 "2026-09-21 13:38:56" (기기 로컬 = KST로 가정),
 * 여러 줄 메시지·쉼표는 큰따옴표로 감싸고, 따옴표는 "" 로 이스케이프 (RFC 4180).
 * User가 빈 줄은 시스템 메시지로 본다.
 */
import { classify } from "./kinds";
import type { Message, ParsedChat, ParseOptions, SystemEvent } from "./parser";
import { kstDate } from "./time";

const HEADER_RE = /^﻿?\s*"?Date"?\s*,\s*"?User"?\s*,\s*"?Message"?\s*$/i;
const DATE_RE = /^(\d{4})-(\d{1,2})-(\d{1,2})[ T](\d{1,2}):(\d{2})(?::(\d{2}))?$/;

export function looksLikeKakaoCsv(raw: string): boolean {
  const firstLine = raw.slice(0, 200).split(/\r?\n/, 1)[0] ?? "";
  return HEADER_RE.test(firstLine);
}

/** RFC 4180 CSV → 행 배열. 따옴표 안의 줄바꿈·쉼표·"" 처리 */
export function parseCsvRows(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let inQuotes = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') { field += '"'; i++; } else inQuotes = false;
      } else field += ch;
      continue;
    }
    if (ch === '"') inQuotes = true;
    else if (ch === ",") { row.push(field); field = ""; }
    else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && text[i + 1] === "\n") i++;
      row.push(field); rows.push(row); row = []; field = "";
    } else field += ch;
  }
  if (field !== "" || row.length) { row.push(field); rows.push(row); }
  return rows;
}

function toDate(s: string): Date | null {
  const m = s.trim().match(DATE_RE);
  if (!m) return null;
  const [, y, mo, d, h, mi] = m;
  return kstDate(Number(y), Number(mo), Number(d), Number(h), Number(mi));
}

export function parseKakaoCsv(raw: string, opts: ParseOptions = {}): ParsedChat {
  const rows = parseCsvRows(raw.replace(/^﻿/, ""));
  const { onProgress, progressEvery = 20000 } = opts;
  const messages: Message[] = [];
  const systemEvents: SystemEvent[] = [];
  let unparsed = 0;
  let contentLines = 0;

  for (let i = 1; i < rows.length; i++) {   // 0번은 헤더
    if (onProgress && i % progressEvery === 0) onProgress(i / rows.length);
    const r = rows[i];
    if (r.length === 1 && r[0].trim() === "") continue;   // 빈 줄
    contentLines++;
    if (r.length < 3) { unparsed++; continue; }
    const [date, user, ...rest] = r;
    const text = rest.join(",");   // 따옴표 없이 쉼표가 들어간 경우 대비
    const ts = toDate(date);
    if (user.trim() === "") {
      if (ts) systemEvents.push({ ts, text: text.trim() });
      // 날짜도 없는 시스템 줄(내보내기 안내 문구 등)은 그냥 건너뛴다
      continue;
    }
    if (!ts) { unparsed++; continue; }
    messages.push({ ts, sender: user.trim(), text: text.replace(/\r\n/g, "\n").replace(/\n+$/, ""), kind: classify(text) });
  }
  onProgress?.(1);

  const participants = [...new Set(messages.map((m) => m.sender))];
  return { title: null, participants, messages, systemEvents, unparsedLines: unparsed, contentLines };
}
