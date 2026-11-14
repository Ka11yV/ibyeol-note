/**
 * 내보내기 파일(.txt / .csv / .zip) → 텍스트.
 * 웹(Web Worker)과 이메일 Worker가 함께 쓴다. 원문은 반환만 하고 어디에도 저장하지 않는다.
 */
import { unzipSync } from "fflate";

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
