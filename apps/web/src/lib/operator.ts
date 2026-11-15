/**
 * 운영자(판매자) 정보 — 이용약관·개인정보처리방침·환불 정책·화면 아래 정보에 쓴다.
 * 결제는 그로블(통신판매중개자)을 거치지만 판매자는 운영자다 → 전자상거래법상 판매자 정보를 보여야 한다.
 * 필수 칸이 null이면 화면에 "[작성 필요: …]"로 보인다. 선택 칸(사업자등록번호 등)은 비어 있으면 표시하지 않는다.
 */
export const OPERATOR = {
  /** 판매자 이름. 개인이면 본인 이름, 사업자등록 후에는 상호 (필수) */
  name: "김규민" as string | null,
  /** 문의·환불·개인정보 요청을 받을 이메일 (필수) */
  email: "kally.intech@gmail.com" as string | null,
  /** 주소 (사업자 등록·통신판매업 신고 후 필수. 그 전 개인 판매자는 중개자(그로블)가 결제창의 판매자 정보로 제공 → 비우면 표시하지 않음) */
  address: null as string | null,
  /** 전화번호 (선택) */
  phone: null as string | null,
  /** 대표자 — 사업자등록 후 상호와 다를 때만 (선택) */
  representative: null as string | null,
  /** 사업자등록번호 (선택: 등록 후 입력) */
  businessNumber: null as string | null,
  /** 통신판매업 신고번호 (선택: 신고 후 입력) */
  mailOrderNumber: null as string | null,
  /** 개인정보 보호책임자 — 비우면 판매자 이름 */
  privacyOfficer: null as string | null,
};

export const fill = (v: string | null, label: string) => v ?? `[작성 필요: ${label}]`;

export const SERVICE_NAME = "이별노트";
/** 정책 시행일 */
export const POLICY_EFFECTIVE_DATE = "2026년 11월 16일";
/** 결과 자동 삭제 기간 */
export const RETENTION_DAYS = 90;

/** 결제 중개 (그로블 사이트 하단 표기 기준, 2026-11 확인) */
export const PAYMENT_INTERMEDIARY = {
  service: "그로블",
  company: "리에종",
  url: "https://www.groble.im",
  privacyUrl: "https://www.groble.im",
};
