/**
 * 내보내기 파일(.txt / .csv / .zip) → 텍스트.
 * 웹(Web Worker)과 이메일 Worker가 함께 쓴다. 원문은 반환만 하고 어디에도 저장하지 않는다.
 */
import { Unzip, UnzipInflate, unzipSync } from "fflate";

/** 압축 해제 후 텍스트 상한. 수십만 줄 대화도 보통 수십 MB 이하 (압축 폭탄 방지) */
export const MAX_TEXT_BYTES = 100 * 1024 * 1024;

export class UnsupportedFileError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "UnsupportedFileError";
  }
}

const decode = (bytes: Uint8Array) => new TextDecoder("utf-8").decode(bytes);

export function readExportFile(bytes: Uint8Array, filename: string): string {
  const name = filename.toLowerCase();
  if (name.endsWith(".txt") || name.endsWith(".csv")) {
    if (bytes.byteLength > MAX_TEXT_BYTES) throw new UnsupportedFileError("파일이 너무 커요.");
    return decode(bytes);
  }
  if (name.endsWith(".zip")) {
    let files: Record<string, Uint8Array>;
    try {
      files = unzipSync(bytes, {
        // .txt만, 선언된 원본 크기가 상한 이하인 것만 해제
        filter: (f) => /\.(txt|csv)$/i.test(f.name) && f.originalSize <= MAX_TEXT_BYTES,
      });
    } catch {
      throw new UnsupportedFileError("압축 파일을 열 수 없어요.");
    }
    // 내보내기 zip에 .txt/.csv가 여러 개면 가장 큰 파일을 대화 본문으로 본다 (가정)
    const best = Object.values(files).sort((a, b) => b.byteLength - a.byteLength)[0];
    if (!best) throw new UnsupportedFileError("압축 파일 안에서 대화 파일(.txt, .csv)을 찾지 못했어요.");
    if (best.byteLength > MAX_TEXT_BYTES) throw new UnsupportedFileError("파일이 너무 커요.");
    return decode(best);
  }
  throw new UnsupportedFileError(".txt, .csv, .zip 파일만 올릴 수 있어요.");
}

// ───────── 큰 파일: 처음부터 끝까지 흘려 읽으며 '머리 + 최근 부분'만 남긴다 ─────────
// 몇 년치 대화는 압축 파일만 수백 MB가 되기도 한다. 휴대폰 브라우저는 그걸 한 번에 메모리에 올리지 못하니,
// 파일을 조각으로 읽고(압축도 조각으로 풀고) 앞머리(제목·CSV 열 이름)와 가장 최근 부분만 들고 있는다.

/** 최근 부분으로 남길 최대 크기 (UTF-8). 대략 20~40만 줄 — 휴대폰 브라우저 메모리에서도 파싱·통계가 가능한 선 */
export const TAIL_TEXT_BYTES = 24 * 1024 * 1024;
/** 앞머리로 남길 크기 (대화 제목·저장 날짜·CSV 열 이름) */
export const HEAD_BYTES = 4096;
/** 풀어낸 전체 크기 상한 (압축 폭탄 방지: 이만큼 풀어도 끝나지 않으면 멈춘다) */
export const MAX_STREAM_BYTES = 4 * 1024 * 1024 * 1024;

export interface ExportText {
  text: string;
  /** 앞부분을 덜어 내고 최근 부분만 읽었는지 */
  truncated: boolean;
  /** 대화 파일의 전체 크기 (압축을 푼 뒤) */
  totalBytes: number;
  /**
   * zip 안에 대화 파일이 여러 개일 때 각각의 텍스트 (아이폰 '도큐먼트로 저장'은 긴 대화를 여러 .txt로 나눠 담는다).
   * 있으면 모두 읽어 합쳐야 한다 (mergeParsedChats). text 는 그중 가장 큰 것.
   */
  parts?: { name: string; text: string; truncated: boolean }[];
}

export interface StreamLimits { tailBytes?: number; headBytes?: number; maxBytes?: number }

const NL = 0x0a;

class HeadTail {
  private head: Uint8Array[] = [];
  private headLen = 0;
  private tail: Uint8Array[] = [];
  private tailLen = 0;
  total = 0;
  dropped = false;

  constructor(private readonly tailBytes: number, private readonly headBytes: number, private readonly maxBytes: number) {}

  push(chunk: Uint8Array) {
    if (!chunk.byteLength) return;
    this.total += chunk.byteLength;
    if (this.total > this.maxBytes) throw new UnsupportedFileError("파일이 너무 커요.");
    if (this.headLen < this.headBytes) {
      const part = chunk.subarray(0, this.headBytes - this.headLen);
      this.head.push(part.slice());
      this.headLen += part.byteLength;
    }
    this.tail.push(chunk.slice());
    this.tailLen += chunk.byteLength;
    // 맨 앞 조각을 버려도 상한보다 많이 남으면 버린다
    while (this.tail.length > 1 && this.tailLen - this.tail[0].byteLength >= this.tailBytes) {
      this.tailLen -= this.tail.shift()!.byteLength;
      this.dropped = true;
    }
  }

  finish(): ExportText {
    const tail = concat(this.tail, this.tailLen);
    if (!this.dropped && tail.byteLength <= this.tailBytes) {
      return { text: decode(tail), truncated: false, totalBytes: this.total };
    }
    // 최근 부분: 상한만큼 자르고, 잘린 첫 줄은 버린다 (줄바꿈 바이트에서 자르므로 UTF-8 글자가 깨지지 않음)
    let cut = tail.subarray(tail.byteLength - this.tailBytes);
    const firstNl = cut.indexOf(NL);
    cut = firstNl >= 0 ? cut.subarray(firstNl + 1) : cut;
    // 앞머리: 머리글 줄만 — 첫 빈 줄까지(제목·저장 날짜, 최대 3줄). 빈 줄이 없으면(CSV 등) 첫 줄만
    const head = concat(this.head, this.headLen);
    const ends: number[] = [];
    let end = 0;
    let blankAt = -1;
    for (let n = 0; n < 3; n++) {
      const nl = head.indexOf(NL, end);
      if (nl < 0) break;
      const isBlank = decode(head.subarray(end, nl)).trim() === "";
      end = nl + 1;
      ends.push(end);
      if (isBlank) { blankAt = end; break; }
    }
    end = blankAt > 0 ? blankAt : (ends[0] ?? 0);
    return { text: decode(head.subarray(0, end)) + decode(cut), truncated: true, totalBytes: this.total };
  }
}

function concat(parts: Uint8Array[], len: number): Uint8Array {
  const out = new Uint8Array(len);
  let o = 0;
  for (const p of parts) { out.set(p, o); o += p.byteLength; }
  return out;
}

async function eachChunk(blob: Blob, fn: (chunk: Uint8Array) => void) {
  const reader = blob.stream().getReader();
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    if (value) fn(value);
  }
}

/**
 * 파일(.txt/.csv/.zip)을 조각으로 읽어 텍스트로. 크면 앞머리 + 최근 부분만 남긴다(truncated).
 * zip은 안의 .txt/.csv만 풀고(사진 등은 건너뜀), 여러 개면 가장 큰 것을 대화로 본다.
 */
export async function readExportBlob(blob: Blob, filename: string, limits: StreamLimits = {}): Promise<ExportText> {
  const tailBytes = limits.tailBytes ?? TAIL_TEXT_BYTES;
  const headBytes = limits.headBytes ?? HEAD_BYTES;
  const maxBytes = limits.maxBytes ?? MAX_STREAM_BYTES;
  const name = filename.toLowerCase();

  if (name.endsWith(".txt") || name.endsWith(".csv")) {
    const ht = new HeadTail(tailBytes, headBytes, maxBytes);
    await eachChunk(blob, (c) => ht.push(c));
    return ht.finish();
  }

  if (name.endsWith(".zip")) {
    const found: HeadTail[] = [];
    let failed: unknown = null;
    const names: string[] = [];
    const uz = new Unzip((file) => {
      if (!/\.(txt|csv)$/i.test(file.name) || /(^|\/)__MACOSX\//.test(file.name)) return;
      const ht = new HeadTail(tailBytes, headBytes, maxBytes);
      found.push(ht);
      names.push(file.name);
      file.ondata = (err, chunk) => {
        if (failed) return;
        if (err) { failed = err; return; }
        try { ht.push(chunk); } catch (e) { failed = e; }
      };
      file.start();
    });
    uz.register(UnzipInflate);
    try {
      await eachChunk(blob, (c) => { if (!failed) uz.push(c); });
      if (!failed) uz.push(new Uint8Array(0), true);
    } catch (e) {
      failed = failed ?? e;
    }
    if (failed instanceof UnsupportedFileError) throw failed;
    if (failed) throw new UnsupportedFileError("압축 파일을 열 수 없어요.");
    const files = found.map((ht, i) => ({ ht, name: names[i] })).filter((f) => f.ht.total > 0).sort((a, b) => b.ht.total - a.ht.total);
    if (!files.length) throw new UnsupportedFileError("압축 파일 안에서 대화 파일(.txt, .csv)을 찾지 못했어요.");
    const best = files[0].ht.finish();
    if (files.length === 1) return best;
    // 여러 조각: 모두 돌려주고, 합치는 건 파싱 뒤에 (같은 두 사람의 대화만 합친다)
    const parts = files.map((f) => { const r = f.ht.finish(); return { name: f.name, text: r.text, truncated: r.truncated }; });
    return { ...best, totalBytes: files.reduce((x, f) => x + f.ht.total, 0), truncated: parts.some((p) => p.truncated), parts };
  }

  throw new UnsupportedFileError(".txt, .csv, .zip 파일만 올릴 수 있어요.");
}
