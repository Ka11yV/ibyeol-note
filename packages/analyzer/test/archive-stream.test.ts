import { zipSync, strToU8 } from "fflate";
import { describe, expect, it } from "vitest";
import { parseKakaoExport, readExportBlob, UnsupportedFileError } from "../src";

/** 아이폰 형식 대화 n줄 (머리 2줄 + 메시지) */
function iosChat(n: number): string {
  const lines = ["도윤 님과 카카오톡 대화", "저장한 날짜 : 2026. 9. 20. 오전 12:40", ""];
  for (let i = 0; i < n; i++) {
    const d = new Date(Date.UTC(2024, 0, 1) + i * 3600_000);
    const who = i % 3 ? "서아" : "도윤";
    lines.push(`${d.getUTCFullYear()}. ${d.getUTCMonth() + 1}. ${d.getUTCDate()}. 오후 ${(d.getUTCHours() % 12) || 12}:00, ${who} : 메시지 ${i} 안녕 오늘 뭐 해?`);
  }
  return lines.join("\n") + "\n";
}
const blob = (s: string | Uint8Array) => new Blob([(typeof s === "string" ? strToU8(s) : s) as BlobPart]);

describe("readExportBlob (큰 파일: 머리 + 최근 부분)", () => {
  it("작은 txt는 그대로", async () => {
    const raw = iosChat(50);
    const r = await readExportBlob(blob(raw), "chat.txt");
    expect(r).toMatchObject({ text: raw, truncated: false });
  });

  it("큰 txt는 제목 줄을 남기고 최근 부분만 — 파서가 그대로 읽는다", async () => {
    const raw = iosChat(5000);
    const r = await readExportBlob(blob(raw), "chat.txt", { tailBytes: 20_000 });
    expect(r.truncated).toBe(true);
    expect(r.totalBytes).toBe(strToU8(raw).byteLength);
    expect(r.text.startsWith("도윤 님과 카카오톡 대화\n")).toBe(true);
    const chat = parseKakaoExport(r.text);
    expect(chat.title).toBe("도윤 님과 카카오톡 대화");
    expect(chat.messages.at(-1)?.text).toContain("메시지 4999");   // 가장 최근은 남는다
    expect(chat.messages[0].text).not.toContain("메시지 0 ");       // 오래된 앞부분은 빠진다
    expect(chat.messages.every((m) => /^메시지 \d+ 안녕 오늘 뭐 해\?$/.test(m.text))).toBe(true);   // 잘린 줄 없음
  });

  it("zip은 안의 대화 파일만 풀고(사진 등은 건너뜀), 크면 최근 부분만", async () => {
    const raw = iosChat(5000);
    const zip = zipSync({
      "Talk_2026.9.20.txt": strToU8(raw),
      "photo.jpg": new Uint8Array(200_000).fill(7),
    });
    const r = await readExportBlob(blob(zip), "KakaoTalk_Chat.zip", { tailBytes: 20_000 });
    expect(r.truncated).toBe(true);
    const chat = parseKakaoExport(r.text);
    expect(chat.messages.at(-1)?.text).toContain("메시지 4999");
  });

  it("CSV는 열 이름 줄을 남겨 CSV로 계속 읽힌다", async () => {
    const rows = ["Date,User,Message"];
    for (let i = 0; i < 3000; i++) rows.push(`2024-01-01 ${String(i % 24).padStart(2, "0")}:00:00,${i % 2 ? "서아" : "도윤"},메시지 ${i}`);
    const r = await readExportBlob(blob(rows.join("\n") + "\n"), "chat.csv", { tailBytes: 10_000 });
    expect(r.truncated).toBe(true);
    expect(r.text.startsWith("Date,User,Message\n")).toBe(true);
    expect(parseKakaoExport(r.text).messages.at(-1)?.text).toBe("메시지 2999");
  });

  it("대화 파일이 없는 zip · 너무 큰 파일 · 모르는 형식", async () => {
    await expect(readExportBlob(blob(zipSync({ "a.jpg": new Uint8Array(10) })), "x.zip")).rejects.toThrow(/찾지 못했어요/);
    await expect(readExportBlob(blob(iosChat(100)), "x.txt", { maxBytes: 1000 })).rejects.toThrow(UnsupportedFileError);
    await expect(readExportBlob(blob("x"), "x.pdf")).rejects.toThrow(/만 올릴 수 있어요/);
  });
});
