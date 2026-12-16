import type { StaticImageData } from "next/image";

/**
 * 동네 사진 한 곳 (D-70). `scripts/build-neighborhood-photos.mjs` 가 만든 표의 값.
 * - m400 · m800: 모바일 3:2, d600 · d1200: 데스크톱 5:2 (WebP q72)
 * - lqM · lqD: 폭 20px 흐린 미리보기(data URL, HTML 인라인)
 */
export interface NeighborhoodPhoto {
  m400: StaticImageData;
  m800: StaticImageData;
  d600: StaticImageData;
  d1200: StaticImageData;
  lqM: string;
  lqD: string;
}
