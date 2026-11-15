/**
 * 운영자(판매자) 정보 — 이용약관·개인정보처리방침·환불 정책에 쓴다.
 * null인 칸은 화면에 "[작성 필요: …]"로 보인다. 출시 전에 모두 채워야 한다 (Paddle 도메인 심사도 법적 이름을 확인한다).
 */
export const OPERATOR = {
  /** 상호. 개인이면 이름 */
  name: null as string | null,
  /** 대표자 */
  representative: null as string | null,
  /** 사업자등록번호 */
  businessNumber: null as string | null,
  /** 주소 (사업장 소재지) */
  address: null as string | null,
  /** 문의·개인정보 요청을 받을 이메일 */
  email: null as string | null,
  /** 개인정보 보호책임자 이름 (대표자와 같아도 된다) */
  privacyOfficer: null as string | null,
};

export const fill = (v: string | null, label: string) => v ?? `[작성 필요: ${label}]`;

export const SERVICE_NAME = "다시, 우리";
/** 정책 시행일 */
export const POLICY_EFFECTIVE_DATE = "2026년 11월 15일";
/** 단순 변심 환불 기간 (Paddle 기준: 14~90일. 14일 미만이면 도메인 심사 탈락) */
export const REFUND_DAYS = 14;
/** 결과 자동 삭제 기간 */
export const RETENTION_DAYS = 90;
