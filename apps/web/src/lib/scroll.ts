"use client";
/**
 * 화면 안에서 단계가 바뀔 때 보던 자리를 맞춘다. scrollIntoView 는 일부 앱 안 브라우저(카톡·인스타)에서
 * 부드러운 스크롤을 무시하거나 고정 헤더 아래로 가려서, 위치를 직접 계산해 window.scrollTo 로 옮긴다.
 * 화면이 다시 그려진 다음 프레임에 움직인다.
 */
const HEADER = 72;   // 위 고정 헤더 + 여유

export function scrollToTopOf(el?: Element | null) {
  requestAnimationFrame(() => {
    const y = el ? el.getBoundingClientRect().top + window.scrollY - HEADER : 0;
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: Math.max(0, y), behavior: reduce ? "auto" : "smooth" });
  });
}
