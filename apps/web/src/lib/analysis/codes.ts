/**
 * 관계 대화 코딩 체계 — 1차 분석(코딩)에서 메시지마다 붙이는 행동 코드.
 * 각 코드는 근거 이론과 판정 기준을 함께 가진다. 프롬프트·집계·화면 설명이 모두 이 표를 쓴다.
 *
 * 이론 출처
 * - Gottman & Silver (1999), Gottman (1994): 연결 시도(bid)와 반응, 네 가지 독(Four Horsemen), 거친 시작, 회복 시도, 5:1 비율
 * - Bowlby (1969/1982), Mikulincer & Shaver (2007), Levine & Heller (2010): 항의 행동, 과활성화/비활성화 전략
 * - Brennan, Clark & Shaver (1998) ECR: 애착 불안·회피 2차원
 * - Christensen & Heavey (1990): 요구-철수 패턴
 * - Reis & Shaver (1988): 친밀감 과정 모델(자기 개방과 반응성)
 */
export const CODES = {
  bid: {
    label: "연결 시도", theory: "Gottman: bid for connection",
    rule: "관심·대화·애정·공감을 청하는 말. 질문, 일상 공유, 만나자는 제안, 감정 표현 등",
  },
  turn_toward: {
    label: "다가감", theory: "Gottman: turning toward",
    rule: "직전 상대의 연결 시도에 관심·호응으로 반응 (짧아도 성의 있으면 해당)",
  },
  turn_away: {
    label: "외면", theory: "Gottman: turning away",
    rule: "직전 상대의 연결 시도를 무시·건성·화제 전환으로 넘김 (\"응\", 늦은 단답 등)",
  },
  turn_against: {
    label: "공격적 반응", theory: "Gottman: turning against",
    rule: "직전 상대의 연결 시도에 짜증·비꼼·거절로 반응",
  },
  criticism: {
    label: "비난", theory: "Gottman: Four Horsemen — criticism",
    rule: "행동이 아니라 성격·사람 전체를 탓함. \"넌 항상/맨날\", \"넌 왜 그래\"",
  },
  contempt: {
    label: "경멸", theory: "Gottman: Four Horsemen — contempt",
    rule: "조롱·비꼼·깔봄·냉소. 상대를 아래로 보는 말. 서운함 표현은 해당하지 않음",
  },
  defensiveness: {
    label: "방어", theory: "Gottman: Four Horsemen — defensiveness",
    rule: "책임을 부인하거나 되받아침. \"내가 뭘\", \"너도 그랬잖아\", 변명으로만 대응",
  },
  stonewalling: {
    label: "담쌓기", theory: "Gottman: Four Horsemen — stonewalling",
    rule: "갈등 대화에서 정서적으로 닫아버림. \"됐어\", \"알아서 해\", 갈등 중 대화 회피",
  },
  harsh_startup: {
    label: "거친 시작", theory: "Gottman: harsh startup",
    rule: "문제 제기를 비난·공격으로 시작함",
  },
  repair_attempt: {
    label: "회복 시도", theory: "Gottman: repair attempt",
    rule: "갈등을 누그러뜨리려는 말. 사과, 농담, 인정, \"우리 다시 얘기하자\"",
  },
  protest_behavior: {
    label: "항의 행동", theory: "Bowlby; Levine & Heller: protest behavior",
    rule: "애착 대상과의 연결이 위협받을 때 연결을 되찾으려는 행동. 연달아 연락, 답장 재촉, 떠보기, 이별 언급으로 반응 끌어내기. 홧김의 \"헤어지자\"·\"그만하자\"처럼 이별을 말하면서도 같은 대화에서 계속 따지거나 서운함을 호소하거나 곧 사과·그리움을 표현하면 boundary가 아니라 이 코드",
  },
  reassurance_seeking: {
    label: "안심 추구", theory: "Mikulincer & Shaver: hyperactivating strategy",
    rule: "관계·애정이 괜찮은지 확인을 구함. \"나 사랑해?\", \"내가 뭐 잘못했어?\"",
  },
  deactivating: {
    label: "거리두기 전략", theory: "Mikulincer & Shaver; Levine & Heller: deactivating strategy",
    rule: "친밀함·감정 대화를 피하려는 신호. 감정 축소, 모호한 답, 바쁨·피곤 이유로 대화 종료, \"혼자 있고 싶어\"",
  },
  demand: {
    label: "요구", theory: "Christensen & Heavey: demand-withdraw",
    rule: "변화·대화를 압박하며 요구함",
  },
  withdraw: {
    label: "철수", theory: "Christensen & Heavey: demand-withdraw",
    rule: "요구에 침묵·회피·화제 전환으로 물러남",
  },
  self_disclosure: {
    label: "자기 개방", theory: "Reis & Shaver: intimacy process",
    rule: "자기 감정·취약함·속마음을 드러냄",
  },
  validation: {
    label: "공감·인정", theory: "Reis & Shaver: perceived responsiveness",
    rule: "상대의 감정·입장을 이해·인정하는 반응",
  },
  affection: {
    label: "애정 표현", theory: "Gottman: fondness & admiration",
    rule: "사랑·그리움·칭찬·고마움 표현",
  },
  positive_humor: {
    label: "유머·장난", theory: "Gottman: positive affect",
    rule: "함께 웃는 농담, 다정한 장난",
  },
  boundary: {
    label: "경계 표현", theory: "자율성 존중 (Deci & Ryan 자기결정이론)",
    rule: "관계·연락에 대한 차분하고 일관된 의사 표현. \"생각해 봤는데 그만하는 게 맞는 것 같아\", \"당분간 연락하지 말아 줘\", \"시간이 필요해\". 감정이 격한 말싸움 중의 이별 언급, 곧바로 번복하거나 반응을 기다리는 이별 언급은 boundary가 아니라 protest_behavior. 일상적인 거절(\"오늘은 피곤해\")도 boundary가 아님",
  },
} as const;

export type Code = keyof typeof CODES;
export const CODE_KEYS = Object.keys(CODES) as Code[];

/** 고트만 비율 계산용 분류 */
export const POSITIVE_CODES: Code[] = ["turn_toward", "repair_attempt", "self_disclosure", "validation", "affection", "positive_humor"];
export const NEGATIVE_CODES: Code[] = ["turn_against", "criticism", "contempt", "defensiveness", "stonewalling", "harsh_startup"];
export const HORSEMEN: Code[] = ["criticism", "contempt", "defensiveness", "stonewalling"];

/** 프롬프트에 넣을 코딩 매뉴얼 */
export function codebookText(): string {
  return CODE_KEYS.map((k) => `- ${k} (${CODES[k].label} · ${CODES[k].theory}): ${CODES[k].rule}`).join("\n");
}
