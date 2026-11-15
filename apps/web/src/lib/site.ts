/**
 * 검색 노출 스위치. 출시 전까지는 꺼 둔다 (미완성 사이트에 우연히 들어와 분석을 돌리면 무료 요약 비용이 든다).
 * 출시할 때 배포 환경 변수 NEXT_PUBLIC_SITE_INDEXABLE=true 로 켠다 (빌드 시점에 반영되므로 다시 빌드해야 한다).
 * 켜도 결과·결제·분석 화면과 API는 항상 검색에서 뺀다 (결과 링크에는 접근 토큰이 들어 있다).
 */
export const SITE_INDEXABLE = process.env.NEXT_PUBLIC_SITE_INDEXABLE === "true";

/** 항상 검색에서 빼는 경로 */
export const PRIVATE_PATHS = ["/r/", "/checkout", "/analyze", "/api/"];
