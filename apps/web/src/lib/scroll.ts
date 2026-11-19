"use client";
/**
 * 화면 안에서 단계가 바뀔 때 보던 자리를 맞춘다. scrollIntoView 는 일부 앱 안 브라우저(카톡·인스타)에서
 * 부드러운 스크롤을 무시하거나 고정 헤더 아래로 가려서, 위치를 직접 계산해 window.scrollTo 로 옮긴다.
 * 화면이 다시 그려진 다음 프레임에 움직인다.
 */
/** 위에 붙어 있는 헤더·탭 줄의 실제 아래 끝 + 여유 (휴대폰은 헤더 아래에 탭 줄이 하나 더 붙는다) */
function topInset(): number {
  let bottom = 0;
  document.querySelectorAll<HTMLElement>("header, nav[aria-label='카테고리']").forEach((el) => {
    const pos = getComputedStyle(el).position;
    if (pos === "sticky" || pos === "fixed") bottom = Math.max(bottom, el.getBoundingClientRect().bottom);
  });
  return (bottom || 56) + 16;
}

export function scrollToTopOf(el?: Element | null) {
  requestAnimationFrame(() => {
    const y = el ? el.getBoundingClientRect().top + window.scrollY - topInset() : 0;
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: Math.max(0, y), behavior: reduce ? "auto" : "smooth" });
  });
}
