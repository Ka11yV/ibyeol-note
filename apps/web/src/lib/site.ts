/**
 * 검색 노출 스위치. 출시 전까지는 꺼 둔다 (미완성 사이트에 우연히 들어와 분석을 돌리면 무료 요약 비용이 든다).
 * 출시할 때 배포 환경 변수 NEXT_PUBLIC_SITE_INDEXABLE=true 로 켠다 (빌드 시점에 반영되므로 다시 빌드해야 한다).
 * 켜도 결과·결제·분석 화면과 API는 항상 검색에서 뺀다 (결과 링크에는 접근 토큰이 들어 있다).
 */
export const SITE_INDEXABLE = process.env.NEXT_PUBLIC_SITE_INDEXABLE === "true";

/** 항상 검색에서 빼는 경로 */
export const PRIVATE_PATHS = ["/r/", "/checkout", "/analyze", "/api/", "/tarot/r/", "/owner"];

/**
 * 사이트 주소 (공유 미리보기·사이트맵·검색용 정식 주소에 쓴다). 도메인을 사면 deploy/build.env 의 NEXT_PUBLIC_SITE_URL 만 바꾸고 다시 배포.
 */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://150-230-255-75.sslip.io").replace(/\/+$/, "");
