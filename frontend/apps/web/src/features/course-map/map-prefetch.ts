/**
 * course-map 좁은 공개 진입점 — 지도 SDK 미리 받기 (#489).
 * 기본 배럴은 지도 · 저장 UI 묶음이라, 다른 화면(저장 목록)에서는 이 진입점만 동적 import 한다.
 */
export { prefetchKakaoMap } from "./lib/kakao-map-prefetch";
