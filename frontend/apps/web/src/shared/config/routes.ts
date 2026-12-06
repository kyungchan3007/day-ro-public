/**
 * 화면 경로 단일 출처(2곳 규칙 — `.agents/guides/ui-layers.md` 3절, 역할분담 4단계).
 * 화면 경로 문자열은 여기서만 적는다. 쿼리 · 끝 슬래시는 쓰는 쪽이 붙인다(기존 주소를 그대로 유지).
 */
export const ROUTES = {
  home: "/",
  login: "/login",
  ageCheck: "/age-check",
  onboarding: "/onboarding",
  courseNew: "/course/new",
  saved: "/saved",
  shareCourse: "/share/course/",
  mypage: "/mypage",
  withdraw: "/mypage/withdraw",
  faq: "/faq",
  faqContact: "/faq/contact",
  terms: "/terms",
  privacy: "/privacy",
  terminated: "/terminated",
} as const;

/** 저장 코스 상세 경로. */
export function savedCourseDetailPath(id: string): string {
  return `${ROUTES.saved}/${id}`;
}
