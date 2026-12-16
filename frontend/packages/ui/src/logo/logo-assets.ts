import logoHorizontal from "./assets/logo-horizontal.webp";

/**
 * 가로 로고 원본 이미지(222 x 53). next/image 없이 <img> 로 그려야 하는 곳용
 * — 예: 앱 루트 오류 화면(global-error)은 모든 화면 첫 번들에 실려 next/image 를 넣으면 화면마다 약 16KB 커진다.
 */
export const logoHorizontalAsset = logoHorizontal;
export const LOGO_HORIZONTAL_RATIO = 222 / 53;
