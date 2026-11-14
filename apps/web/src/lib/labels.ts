/** 리포트 enum → 화면 문구 */
export const TYPE_LABEL = { secure: "안정형", anxious: "불안형", avoidant: "회피형", fearful_avoidant: "혼란형" } as const;
export const TYPE_DESC = {
  secure: "가까워지는 것도, 혼자 있는 것도 비교적 편안한 경향",
  anxious: "관계가 흔들리면 확인과 안심을 강하게 원하는 경향",
  avoidant: "가까워질수록 부담을 느끼고 거리를 두는 경향",
  fearful_avoidant: "가까워지고 싶으면서도 동시에 두려운 경향",
} as const;
export const PHASE_LABEL = { honeymoon: "설렘", stable: "안정", friction: "마찰", cooling: "식어감", breakup: "이별" } as const;
export const PATTERN_LABEL = {
  criticism: "비난", contempt: "경멸", defensiveness: "방어", stonewalling: "담쌓기",
  pursue_withdraw: "다가가기–물러나기", other: "기타",
} as const;
export const LIKELIHOOD_LABEL = { low: "가능성 낮음", medium: "가능성 보통", high: "가능성 높음" } as const;
export const REUNION_LABEL = {
  try_carefully: { title: "조심스럽게 시도해 볼 수 있어요", tone: "good" },
  wait_and_heal_first: { title: "먼저 나를 회복하는 시간이 필요해요", tone: "wait" },
  not_recommended: { title: "지금은 다시 다가가지 않는 게 좋아요", tone: "stop" },
} as const;

/** 재회 모드('다시 만나고 싶어요')일 때의 문구 */
export const REUNION_LABEL_REUNITE = {
  try_carefully: { title: "지금부터 차근차근 다가갈 수 있어요", tone: "good" },
  wait_and_heal_first: { title: "준비 기간을 가진 뒤 다가가면 가능성이 높아져요", tone: "good" },
  not_recommended: { title: "지금은 상대의 뜻을 먼저 존중해야 하는 상황이에요", tone: "stop" },
} as const;

export const HORSEMAN_LABEL = { criticism: "비난", contempt: "경멸", defensiveness: "방어", stonewalling: "담쌓기" } as const;
export const HORSEMAN_DESC = {
  criticism: "행동이 아니라 사람 전체를 탓하는 말",
  contempt: "조롱·비꼼처럼 상대를 아래로 보는 말 (고트만이 가장 해롭다고 본 신호)",
  defensiveness: "책임을 부인하거나 되받아치는 반응",
  stonewalling: "갈등이 버거울 때 마음을 닫고 대화를 끊는 반응",
} as const;
export const SEVERITY_LABEL = { low: "약함", medium: "보통", high: "강함" } as const;

/** Knapp(1978) 관계 단계 모델: 가까워지는 5단계 + 멀어지는 5단계 */
export const KNAPP_STAGES = [
  { key: "initiating", label: "시작", desc: "첫인상과 가벼운 인사를 나누는 단계" },
  { key: "experimenting", label: "탐색", desc: "서로를 알아가며 공통점을 찾는 단계" },
  { key: "intensifying", label: "강화", desc: "감정 표현이 늘고 가까워지는 단계" },
  { key: "integrating", label: "통합", desc: "'우리'로 묶이는 단계" },
  { key: "bonding", label: "결속", desc: "관계를 공식적으로 약속하는 단계" },
  { key: "differentiating", label: "차이 인식", desc: "서로 다른 점이 크게 느껴지기 시작하는 단계" },
  { key: "circumscribing", label: "대화 축소", desc: "민감한 주제를 피하며 대화가 줄어드는 단계" },
  { key: "stagnating", label: "정체", desc: "대화가 형식적이 되고 관계가 멈춘 듯한 단계" },
  { key: "avoiding", label: "회피", desc: "서로 마주치거나 연락하는 것을 피하는 단계" },
  { key: "terminating", label: "종결", desc: "관계를 끝내는 단계" },
] as const;

/** 애착 두 축 중 기준선(50%) 근처인 축. 유형 이름 하나로 가려지는 경향을 함께 보여 주기 위해 쓴다 */
export const BORDERLINE_MARGIN = 0.08;
export function borderlineAxes(d: { anxiety: number; avoidance: number }): ("불안" | "회피")[] {
  const out: ("불안" | "회피")[] = [];
  if (Math.abs(d.anxiety - 0.5) <= BORDERLINE_MARGIN) out.push("불안");
  if (Math.abs(d.avoidance - 0.5) <= BORDERLINE_MARGIN) out.push("회피");
  return out;
}
export function borderlineNote(d: { anxiety: number; avoidance: number }): string | null {
  const axes = borderlineAxes(d);
  return axes.length ? `${axes.join("·")}이 기준선 근처라 그 경향도 함께 볼 수 있어요` : null;
}
