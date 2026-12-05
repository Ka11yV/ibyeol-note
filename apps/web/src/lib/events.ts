/**
 * 서비스 이용 단계 (익명). supabase/migrations/0016_events.sql
 * 단계 이름은 어드민 퍼널·그래프의 기준이라, 바꾸면 lib/server/admin.ts 도 함께 고친다.
 */
export const EVENT_STEPS = [
  "visit",            // 탭의 첫 페이지 (detail: 들어온 곳 home·analyze·tarot·guide·sample·result·other)
  "analyze_view",     // 대화 가져오기 화면
  "tour_step",        // 파일을 받기 전 예시 리포트 넘겨 보기 (detail: 1·2·3장)
  "tour_done",        // 예시를 끝까지 보고 '내 대화로' 누름
  "tour_skip",        // 예시를 건너뜀 (detail: 몇 장에서)
  "method_next",      // 방법 고르고 다음 (detail: upload·email)
  "upload_view",      // 파일 올리기 화면
  "email_view",       // 메일 보내기 화면
  "inbox_created",    // 일회용 메일 주소 받음
  "inbox_copied",     // 주소 복사
  "mail_receiving",   // 메일이 도착하기 시작함
  "mail_received",    // 메일 받음 → 이 기기로 가져오기
  "mail_failed",      // 메일 처리 실패 (detail: 사유)
  "inbox_expired",    // 메일이 안 오고 주소 만료
  "file_selected",    // 파일 고름
  "parse_ok",         // 파일 읽기 성공
  "parse_fail",       // 파일 읽기 실패 (detail: 실패 코드)
  "parse_partial",    // 나뉜 대화 중 일부만 올림 (저장한 날짜와 마지막 메시지가 한참 차이)
  "me_selected",      // '어느 쪽이 나' 고름
  "submit",           // 분석 요청 (detail: upload·email)
  "submit_fail",      // 분석 요청 실패 (detail: limit·busy·error)
  "free_view",        // 무료 1장 화면이 열림 (결제 전)
  "read_depth",       // 무료 부분을 어디까지 읽었나 (detail: 25·50·75·100)
  "note_page",        // 결제 전 노트를 넘겨 본 장 (detail: 1 = 1장, 2 = 2장 끊김, 3 = 잠긴 장 + 결제)
  "continue_click",   // '이어서 읽기' 누름 (detail: p2·p3 = 몇 번째 장에서)
  "analysis_failed",  // 분석 실패 화면
  "checkout_view",    // 리포트 결제 페이지
  "tarot_view",       // 타로 첫 화면
  "tarot_draw",       // 카드 뽑음 (detail: 질문 종류)
  "tarot_paywall",    // 타로 결제 안내
  "tarot_pay_click",  // 타로 결제 버튼
  "tarot_result_view", // 타로 결과 화면을 엶
  "tarot_to_analyze",  // 타로에서 '내 대화로 알아보기' 누름 (detail: result = 결과 아래, today = 오늘 이미 본 화면)
  "test_start",       // 심리 테스트 시작 (detail: 테스트 slug, '-'는 '_')
  "test_done",        // 테스트 끝까지 답함 (detail: slug)
  "test_share",       // 결과 공유 (detail: link·threads·image)
  "test_to_analyze",  // 테스트 결과에서 '내 대화로 확인하기' 누름 (detail: slug)
  "home_card",        // 홈 콘텐츠 목록 썸네일 누름 (detail: 테스트 slug·tarot·sound·guide)
] as const;
export type EventStep = (typeof EVENT_STEPS)[number];

export const DETAIL_RE = /^[a-z0-9_]{0,32}$/;
export const SID_RE = /^[a-z0-9]{12,32}$/;
