import type { CourseSummaryItem } from "@/shared/api/openapi/dayro.openapi";
import { formatKoreanDate } from "@/shared/lib/format-date";

export interface SavedCourseCardViewModel {
  id: string;
  name: string;
  desc?: string;
  /** 장소 수 — 카드 아래 줄 체크포인트 원 개수 · "n곳"(시안 16). */
  placeCount: number;
  /** "n곳" 뒤 정보 "역삼동 · 2026.08.07 저장"(시안 16 정보 한 줄). */
  meta: string;
}

/**
 * 저장 코스 목록 API 응답을 `/saved` 카드 표시 계약으로 변환한다.
 * 목록 API 설명 필드는 카드 소개 문구로 그대로 노출한다.
 */
export function buildSavedCourseCardViewModel(
  course: CourseSummaryItem,
): SavedCourseCardViewModel {
  return {
    id: course.id,
    name: course.title,
    desc: course.description ?? undefined,
    placeCount: course.placeCount,
    meta: `${course.regionName} · ${formatKoreanDate(course.createdAt, " 저장")}`,
  };
}
