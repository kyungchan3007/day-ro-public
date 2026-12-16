/**
 * course 도메인 공개 API (entities, 역할분담 5단계 — `.agents/guides/ui-layers.md` 3절).
 * 여러 슬라이스가 함께 쓰는 코스 도메인 타입 · 순수 규칙 · 도메인 값 보관 헬퍼. 밖에서는 이 파일로만 import 한다.
 */
export type {
  Meridiem,
  PurposeChoice,
  SituationAnswers,
  SituationRegionValue,
  Time,
  TimeRange,
} from "./model/situation";
export {
  isSameCourseOrder,
  reorderCoursePlaces,
  toCoursePreviewPoints,
  type CoursePlaceItem,
  type CoursePoint,
} from "./model/course-preview";
export { PURPOSE_ICON } from "./model/purpose-icon";
export { buildPlaceDetails, type PlaceDetailRow } from "./model/place-detail";
export { buildNaverRouteDeepLink, ROUTE_DEEPLINK_APPNAME } from "./model/naver-route";
export { clearCoursePurposePreset, takeCoursePurposePreset, writeCoursePurposePreset } from "./lib/course-purpose-preset";
export { clearCourseRegionPreset, takeCourseRegionPreset, writeCourseRegionPreset } from "./lib/course-region-preset";
