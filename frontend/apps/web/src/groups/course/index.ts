/**
 * 코스 묶음 공통 UI (L3, issue #381).
 * 코스 입력 · 결과 · 지도 · 저장 화면이 같은 의미로 쓰는 표현만 둔다. 묶음 밖에서는 이 파일로만 import 한다.
 * 소속 슬라이스 목록: apps/web/ui-owners.json
 */
export * from "./ui/icon";
export * from "./ui/feedback";
export * from "./ui/course";
export * from "./ui/badge";
export * from "./ui/route";
export * from "./ui/card";
export * from "./ui/detail";
export { useCoursePreviewOrder } from "./hooks/useCoursePreviewOrder";
export type { UseCoursePreviewOrderValue } from "./hooks/useCoursePreviewOrder";
export * from "./ui/pin";
