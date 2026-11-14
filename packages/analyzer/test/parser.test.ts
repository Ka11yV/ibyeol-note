import { describe, expect, it } from "vitest";
import { assertOneOnOne, NotOneOnOneError, parseKakaoExport, toKstIso } from "../src/index";
import { fixture } from "./helpers";

const iso = (d: Date) => toKstIso(d);

describe("iOS 샘플", () => {
  const chat = parseKakaoExport(fixture("ios_sample.txt"));

  it("제목, 참여자, 메시지 수", () => {
    expect(chat.title).toBe("김민지 님과 카카오톡 대화");
    expect(chat.participants).toEqual(["김민지", "규민"]);
    expect(chat.messages).toHaveLength(34);
    expect(chat.unparsedLines).toBe(0);
    expect(() => assertOneOnOne(chat)).not.toThrow();
  });

  it("오전/오후를 KST로 해석", () => {
    expect(iso(chat.messages[0].ts)).toBe("2024-01-03T20:01:00+09:00");
    expect(chat.messages[0]).toMatchObject({ sender: "김민지", text: "오늘 뭐해?", kind: "text" });
  });

  it("여러 줄 메시지를 이어 붙임", () => {
    const m = chat.messages.find((x) => x.text.startsWith("좋아!!"));
    expect(m?.text).toBe("좋아!! 내가 예매할게\n여기로 와 서울 마포구 월드컵로 12");
  });

  it("시스템 메시지는 별도로 분리", () => {
    expect(chat.systemEvents).toHaveLength(1);
    expect(chat.systemEvents[0].text).toBe("김민지님이 나갔습니다.");
  });

  it("메시지 종류 분류", () => {
    const kinds = Object.fromEntries(chat.messages.map((m) => [m.text, m.kind]));
    expect(kinds["사진"]).toBe("photo");
    expect(kinds["이모티콘"]).toBe("emoticon");
    expect(kinds["삭제된 메시지입니다."]).toBe("deleted");
  });
});

describe("엣지 케이스", () => {
  const chat = parseKakaoExport(fixture("edge_cases.txt"));
  const byText = (prefix: string) => chat.messages.find((m) => m.text.startsWith(prefix))!;

  it("BOM이 있어도 제목을 읽음", () => {
    expect(chat.title).toBe("테스트 님과 카카오톡 대화");
  });

  it("24시간제", () => {
    expect(iso(byText("24시간제 자정").ts)).toBe("2024-02-01T00:05:00+09:00");
    expect(iso(byText("24시간제 오후").ts)).toBe("2024-02-01T13:30:00+09:00");
  });

  it("오전 12시 = 0시, 오후 12시 = 정오", () => {
    expect(iso(byText("오전 12시").ts)).toBe("2024-02-01T00:10:00+09:00");
    expect(iso(byText("오후 12시").ts)).toBe("2024-02-01T12:10:00+09:00");
  });

  it("메시지 사이 빈 줄은 메시지 끝에 붙지 않음", () => {
    expect(byText("24시간제 오후").text).toBe("24시간제 오후");
  });

  it("빈 줄을 포함한 여러 줄 메시지", () => {
    expect(byText("첫 줄").text).toBe("첫 줄\n\n중간에 빈 줄이 있는 여러 줄 메시지\n마지막 줄");
  });

  it("이모지 보존", () => {
    expect(byText("이모지").text).toBe("이모지 😂🥰❤️ 👍🏻");
  });

  it.each([
    ["사진 12장", "photo"],
    ["동영상", "video"],
    ["https://example.com/a?b=1", "link"],
    ["파일: 계약서.pdf", "file"],
    ["보이스톡 해요", "call"],
    ["음성메시지(0:12)", "voice"],
    ["메시지가 삭제되었습니다.", "deleted"],
  ])("'%s' → %s", (text, kind) => {
    expect(byText(text).kind).toBe(kind);
  });

  it("본문 속 ' : '는 보낸 사람 구분자로 오인하지 않음", () => {
    expect(byText("콜론이").sender).toBe("바다");
    expect(byText("콜론이").text).toBe("콜론이 들어간 메시지 : 이것도 본문");
  });

  it("내용이 빈 메시지도 메시지로 인식", () => {
    expect(chat.messages.some((m) => m.sender === "하늘" && m.text === "")).toBe(true);
  });

  it("시스템 메시지 두 형식(콜론, 쉼표)", () => {
    expect(chat.systemEvents.map((e) => e.text)).toEqual(["바다님이 들어왔습니다.", "하늘님이 나갔습니다."]);
  });

  it("대시로 감싼 날짜 구분선", () => {
    expect(byText("구분선 다음").sender).toBe("하늘");
    expect(chat.unparsedLines).toBe(0);
    expect(chat.participants.sort()).toEqual(["바다", "하늘"]);
  });

  it("CRLF 줄바꿈", () => {
    const crlf = parseKakaoExport(fixture("ios_sample.txt").replace(/\n/g, "\r\n"));
    expect(crlf.messages).toHaveLength(34);
    expect(crlf.messages[5].text).toBe("좋아!! 내가 예매할게\n여기로 와 서울 마포구 월드컵로 12");
  });
});

describe("Android 포맷", () => {
  const chat = parseKakaoExport(fixture("android_sample.txt"));

  it("메시지와 시각을 읽음", () => {
    expect(chat.participants).toEqual(["박서준", "이하나"]);
    expect(chat.messages).toHaveLength(8);
    expect(iso(chat.messages[0].ts)).toBe("2024-01-03T20:01:00+09:00");
    expect(chat.messages[3].kind).toBe("photo");
    expect(chat.messages[6].text).toBe("좋은 아침~\n같이 점심 먹을래?");
    expect(chat.unparsedLines).toBe(0);
  });
});

describe("1:1 검증", () => {
  it("단톡방은 거부", () => {
    const chat = parseKakaoExport(fixture("group_chat.txt"));
    expect(() => assertOneOnOne(chat)).toThrow(NotOneOnOneError);
  });

  it("한 명만 말한 대화도 거부", () => {
    const chat = parseKakaoExport("2024. 2. 1. 오후 1:00, 가 : 안녕");
    expect(() => assertOneOnOne(chat)).toThrow(/1명/);
  });
});

describe("읽을 수 없는 줄", () => {
  it("첫 메시지 전의 알 수 없는 줄은 unparsed로 셈", () => {
    const chat = parseKakaoExport("알 수 없는 줄\n2024. 2. 1. 오후 1:00, 가 : 안녕");
    expect(chat.unparsedLines).toBe(1);
    expect(chat.contentLines).toBe(2);
  });

  it("빈 입력", () => {
    const chat = parseKakaoExport("");
    expect(chat.messages).toEqual([]);
    expect(chat.unparsedLines).toBe(0);
  });
});

describe("진행률 콜백", () => {
  it("0에서 시작해 1로 끝남", () => {
    const seen: number[] = [];
    parseKakaoExport(fixture("ios_sample.txt"), { onProgress: (r) => seen.push(r), progressEvery: 10 });
    expect(seen[0]).toBe(0);
    expect(seen.at(-1)).toBe(1);
    expect([...seen].sort((a, b) => a - b)).toEqual(seen);
  });
});
