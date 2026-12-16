/**
 * 스토리별 접근성 예외 설정 (issue #496 후속, 2026-12-09 사용자 승인).
 * 전역 기준은 preview.tsx `a11y.test: "error"`. 예외는 여기 한 곳에 사유와 함께 둔다.
 */

/**
 * 꾸밈 그림 예외: 실제 화면을 흉내 낸 그림(`data-decorative` 표시, aria-hidden)의 글자는
 * WCAG 1.4.3 "그림의 일부인 글자"(incidental)로 대비 기준에서 빠진다.
 * color-contrast 만 그림 밖 요소로 좁히고, 다른 규칙 · 그림 밖 글자(캐러셀의 숨은 장 문구 포함)는 그대로 검사한다.
 * 쓰는 곳: 온보딩 장별 그림(OnboardingVisuals · OnboardingCarousel 스토리).
 */
export const decorativeVisualA11y = {
  config: {
    rules: [{ id: "color-contrast", selector: "*:not([data-decorative], [data-decorative] *)" }],
  },
};
