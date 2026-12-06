/**
 * 저장 코스 상세(지도)로 가기 직전 지도 SDK 미리 받기 (#489).
 * 목록 첫 로드 번들에 지도 로더를 넣지 않도록 누르는 순간 동적 import 한다.
 */
export function prefetchCourseMap(): void {
  void import("@/features/course-map/map-prefetch").then((m) => m.prefetchKakaoMap(), () => {});
}
