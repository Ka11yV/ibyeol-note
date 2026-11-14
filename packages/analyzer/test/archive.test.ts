import { describe, expect, it } from "vitest";
import { strToU8, zipSync } from "fflate";
import { readExportFile, UnsupportedFileError } from "../src/index";
import { fixture } from "./helpers";

describe("readExportFile", () => {
  const text = fixture("ios_sample.txt");

  it(".txt", () => {
    expect(readExportFile(strToU8(text), "KakaoTalk_Chat.TXT")).toBe(text);
  });

  it(".zip 안의 가장 큰 .txt를 고름", () => {
    const zip = zipSync({ "readme.txt": strToU8("x"), "Talk_chat.txt": strToU8(text), "photo.jpg": new Uint8Array(10) });
    expect(readExportFile(zip, "export.zip")).toBe(text);
  });

  it(".txt가 없는 zip은 에러", () => {
    const zip = zipSync({ "photo.jpg": new Uint8Array(10) });
    expect(() => readExportFile(zip, "a.zip")).toThrow(UnsupportedFileError);
  });

  it("깨진 zip은 에러", () => {
    expect(() => readExportFile(new Uint8Array([1, 2, 3]), "a.zip")).toThrow(UnsupportedFileError);
  });

  it("다른 확장자는 에러", () => {
    expect(() => readExportFile(new Uint8Array(1), "a.pdf")).toThrow(/\.txt, \.csv, \.zip/);
  });
});
