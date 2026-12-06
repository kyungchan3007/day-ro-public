import type { SituationAnswers } from "@/entities/course";
import type { PlaceCandidate } from "@/shared/api/openapi/dayro.openapi";
import {
  COURSE_TEXT_LIMITS,
  courseSaveRequestSchema,
  type CourseSaveRequest,
} from "@/shared/api/openapi/dayro.openapi";
import { formatApiTime } from "@/shared/lib/time";

/**
 * 코스명 · 한 줄 설명 최대 길이. 백엔드 `@Size`(15 · 20)와 같아야 해서 계약 상수를 그대로 쓴다.
 * 예전에는 20 · 40 으로 따로 적혀 있어 16~20자 코스명은 백엔드 400, 21~40자 설명은 계약 검사에서 막혔다.
 */
export const NAME_MAX = COURSE_TEXT_LIMITS.titleMax;
export const DESC_MAX = COURSE_TEXT_LIMITS.descriptionMax;

export const COURSE_SAVE_MISSING_INFO_MESSAGE = "코스 저장에 필요한 정보가 부족합니다.";

/** 저장 sheet 가 수집하는 코스 저장 초안. */
export interface CourseSaveDraft {
  name: string;
  description: string;
}

const PURPOSE_TO_API_VALUE: Record<
  NonNullable<SituationAnswers["purpose"]>,
  CourseSaveRequest["purpose"]
> = {
  date: "CASUAL_DATE",
  blind: "BLIND_DATE",
  friends: "FRIENDS",
  anniversary: "ANNIVERSARY",
};

/**
 * 저장 sheet 초안과 현재 장소 순서를 백엔드 저장 계약으로 직렬화한다.
 * 코스명/한줄설명을 백엔드 저장 계약으로 함께 전달한다.
 */
export function buildCourseSaveRequest(params: {
  draft: CourseSaveDraft;
  answers: SituationAnswers;
  places: readonly PlaceCandidate[];
}): CourseSaveRequest {
  const { draft, answers, places } = params;

  if (!answers.time || !answers.region || !answers.purpose) {
    throw new Error(COURSE_SAVE_MISSING_INFO_MESSAGE);
  }

  return courseSaveRequestSchema.parse({
    title: draft.name,
    description: draft.description || null,
    districtId: answers.region.districtId,
    purpose: PURPOSE_TO_API_VALUE[answers.purpose],
    startTime: formatApiTime(answers.time.start),
    endTime: formatApiTime(answers.time.end),
    places: places.map((place) => ({
      placeId: place.placeId,
      name: place.name,
      category: place.category,
      address: place.address,
      rating: place.rating,
      userRatingCount: place.userRatingCount,
      businessHours: place.businessHours,
      latitude: place.latitude,
      longitude: place.longitude,
      photoUrl: place.photoUrl ?? null,
    })),
  });
}
