import "server-only";

/**
 * 외부 백엔드 API 경로 단일 출처(역할분담 4b). 서버 전용 호출부(`shared/api/server-*`)만 쓴다.
 * BFF 경로(`endpoints.ts`)와 값이 같아도 다른 계약(우리 서버 ↔ 백엔드)이라 따로 둔다.
 */
export const BACKEND_ENDPOINTS = {
  authKakaoToken: "/api/auth/kakao/token",
  authAgeVerifications: "/api/auth/age-verifications",
  authBirthYear: "/api/auth/birth-year",
  authRefresh: "/api/auth/refresh",
  authMe: "/api/auth/me",
  authLogout: "/api/auth/logout",
  authWithdraw: "/api/auth/withdraw",
  courses: "/api/courses",
  regions: "/api/regions",
  regionPopularKeywords: "/api/regions/popular-keywords",
  situations: "/api/situations",
  inquiries: "/api/inquiries",
  surveyBeta: "/api/surveys/beta",
  placePhoto: "/api/places/photo",
} as const;

/** 저장 코스 상세 · 수정 · 삭제 경로(id 는 호출부가 검증한 뒤 넘긴다). */
export function backendCourseDetailPath(courseId: string): string {
  return `${BACKEND_ENDPOINTS.courses}/${encodeURIComponent(courseId)}`;
}

/** 다른 코스 보기 경로(requestId 는 호출부가 검증한 뒤 넘긴다). */
export function backendSituationRetryPath(requestId: string): string {
  return `${BACKEND_ENDPOINTS.situations}/${encodeURIComponent(requestId)}/retry`;
}
