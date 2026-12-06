/**
 * 브라우저 저장소(localStorage · sessionStorage) 키 단일 출처(역할분담 4단계).
 * 데이로가 브라우저에 남기는 키는 모두 여기서 정한다 — 해지 · 탈퇴 때 지우는 목록(`features/auth/model/termination`)도
 * 이 목록에서 만들어, 새 키를 추가하면 정리 대상에도 자동으로 들어간다. 기기 식별값은 쿠키라 여기 없다.
 */
export const STORAGE_KEYS = {
  /** 상황입력 → 결과 → 지도 진행 상태(issue #129). */
  courseFlow: "dayro:course-flow:v1",
  /** 로그인 왕복 동안 진행 상태 인계(issue #169). */
  courseFlowHandoff: "dayro:course-flow-handoff:v1",
  /** 로그인 후 이어 할 코스 저장(issue #169). */
  pendingCourseSave: "dayro:pending-course-save:v1",
  /** 홈에서 고른 목적 미리 채우기. */
  coursePurposePreset: "dayro:course-purpose-preset",
  /** 홈에서 고른 많이 찾는 동네 미리 채우기. */
  courseRegionPreset: "dayro:course-region-preset",
  /** 베타 설문 참여 표시(값 "1"). 코스 흐름에서 다시 묻지 않는다. 응답 내용은 저장하지 않는다. */
  betaSurveyDone: "dayro:beta-survey-done",
  /** 비회원 둘러보기 방문 표시(issue #244). */
  guestVisit: "dayro_guest_visit",
  /** 첫 유입 정보(UTM, 90일). */
  firstTouch: "dayro_first_touch",
  /** 해지 예정 안내를 이 탭에서 닫음(issue #391). */
  terminationNoticeDismissed: "dayro:termination-notice-dismissed",
  /** 코스 생성 전 생년월일 입력을 이 탭에서 건너뜀(값 "1", 2026-12-05). 생년월일 값은 저장하지 않는다. */
  birthYearSkipped: "dayro:birth-year-skipped",
} as const;

/** 뒤에 식별자를 붙여 쓰는 키의 접두사(분석 이벤트 중복 방지). */
export const STORAGE_KEY_PREFIXES = {
  authConsumed: "dayro_auth_consumed:",
  generated: "dayro_generated:",
} as const;
