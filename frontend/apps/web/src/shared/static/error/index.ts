/**
 * 오류 화면 정적 문구 (오류 정리 1단계, 2026-12-06 시안 승인).
 * 설명은 줄 배열 — 화면 폭과 무관하게 정한 위치에서만 줄을 바꾼다.
 */
export const errorStatic = {
  notFound: {
    metaTitle: "페이지를 찾을 수 없어요 | 데이로",
    title: "페이지를 찾을 수 없어요",
    lines: ["주소가 바뀌었거나", "없어진 페이지예요."],
    homeLabel: "홈으로",
  },
  error: {
    metaTitle: "문제가 생겼어요 | 데이로",
    title: "문제가 생겼어요",
    lines: ["일시적인 오류예요.", "잠시 후 다시 시도해 주세요."],
    retryLabel: "다시 시도",
    homeLabel: "홈으로",
  },
} as const;
