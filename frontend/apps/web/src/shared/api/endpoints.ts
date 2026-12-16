export const BFF_ENDPOINTS = {
  health: "/api/health",
  authAgeCheck: "/api/auth/age-check",
  authKakaoStart: "/api/auth/kakao/start",
  authKakaoToken: "/api/auth/kakao/token",
  authKakaoCallback: "/api/auth/kakao/callback",
  /** 백엔드 생년월일 만 14세 확인(issue #391, 백엔드 #390). */
  authAgeVerifications: "/api/auth/age-verifications",
  /** 백엔드 기존 회원 약관 재동의(issue #391, 백엔드 #390). */
  authTermsAgreements: "/api/auth/terms/agreements",
  /** 기존 회원 생년월일(출생연도) 등록(백엔드 #458). 로그인 필요. */
  authBirthYear: "/api/auth/birth-year",
  authMe: "/api/auth/me",
  authTerminated: "/api/auth/terminated",
  authRefresh: "/api/auth/refresh",
  authLogout: "/api/auth/logout",
  authWithdraw: "/api/auth/withdraw",
  regions: "/api/regions",
  regionPopularKeywords: "/api/regions/popular-keywords",
  situations: "/api/situations",
  courses: "/api/courses",
  inquiries: "/api/inquiries",
  /** 베타 설문 제출(백엔드 #406). 비회원 허용, BFF 가 기기 ID 를 붙인다. */
  surveyBeta: "/api/surveys/beta",
  placePhoto: "/api/places/photo",
} as const;

export const SITUATION_RETRY_PATH_TEMPLATE = "/api/situations/:requestId/retry";

export function buildSituationRetryEndpoint(requestId: string) {
  return `${BFF_ENDPOINTS.situations}/${encodeURIComponent(requestId)}/retry`;
}
