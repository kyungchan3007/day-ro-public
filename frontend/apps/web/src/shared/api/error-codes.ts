/**
 * 백엔드 오류 코드표 — 오류 정리 2단계 단일 출처 (브라우저 · 서버 공용 순수 모듈).
 * 백엔드 `global/error/ErrorCode.java` 의 코드 28개를 같은 순서로 옮겼다. 백엔드 ErrorCode 를 바꾸면 여기도 같이 바꾼다.
 * 판단은 상태코드와 짝으로만 한다 — 같은 코드라도 상태가 다르면 다른 오류다.
 */

/**
 * 오류를 만난 화면이 할 일(3단계 리다이렉트 일원화가 쓴다).
 * - `login` 로그인으로 · `withdrawn` 브라우저 저장값 정리 후 로그인 · `terminated` 해지 안내 화면
 * - `ageCheck` 나이 · 약관 확인 화면 · `termsRefresh` 새로고침 후 다시 동의
 * - `restart` 처음부터 다시 · `limit` 한도 안내(서버 문구) · `retryLater` 잠시 후 다시
 * - `notFound` 없는 대상 · `done` 이미 끝난 일(완료로 처리) · `skip` 묻지 않고 진행 · `message` 서버 문구 표시
 */
export type ErrorAction =
  | "login"
  | "withdrawn"
  | "terminated"
  | "ageCheck"
  | "termsRefresh"
  | "restart"
  | "limit"
  | "retryLater"
  | "notFound"
  | "done"
  | "skip"
  | "message";

export const BACKEND_ERROR_CODES = {
  INVALID_INPUT_VALUE: { status: 400, action: "message" },
  UNAUTHORIZED: { status: 401, action: "login" },
  FORBIDDEN: { status: 403, action: "message" },
  NOT_FOUND: { status: 404, action: "notFound" },
  INTERNAL_SERVER_ERROR: { status: 500, action: "retryLater" },
  KAKAO_AUTH_FAILED: { status: 401, action: "login" },
  INVALID_TOKEN: { status: 401, action: "login" },
  MEMBER_NOT_FOUND: { status: 404, action: "login" },
  /** 이미 탈퇴한 회원의 토큰(카카오 연결 해제 등). 일반 만료 `INVALID_TOKEN` 과 구분한다. */
  MEMBER_WITHDRAWN: { status: 401, action: "withdrawn" },
  /** 신규 가입 또는 재동의에 만 14세 확인값이 없음 · 만료 · 위조(issue #324). */
  AGE_CONFIRMATION_REQUIRED: { status: 403, action: "ageCheck" },
  /** 생년월일 확인: 만 14세 미만(issue #391). */
  AGE_UNDER_14: { status: 403, action: "ageCheck" },
  /** 신규 가입인데 약관 동의 버전이 없거나 옛 버전. */
  TERMS_AGREEMENT_REQUIRED: { status: 403, action: "ageCheck" },
  /** 동의 화면을 띄운 사이 약관 버전이 바뀜. */
  TERMS_VERSION_MISMATCH: { status: 409, action: "termsRefresh" },
  /** 기존 회원 생년월일 등록: 서버 기능 꺼짐 — 묻지 않고 진행한다(백엔드 #458). */
  BIRTH_YEAR_NOT_ENABLED: { status: 404, action: "skip" },
  /** 기존 회원 생년월일 등록: 이미 등록됨 — 완료로 본다(백엔드 #458). */
  BIRTH_YEAR_ALREADY_REGISTERED: { status: 409, action: "done" },
  /** 이용계약이 해지된 계정(이용약관 제8조). */
  MEMBER_TERMINATED: { status: 403, action: "terminated" },
  REGION_NOT_FOUND: { status: 404, action: "message" },
  NO_PLACES_FOUND: { status: 404, action: "message" },
  PLACE_PHOTO_NOT_FOUND: { status: 404, action: "message" },
  COURSE_NOT_FOUND: { status: 404, action: "notFound" },
  COURSE_PLACE_MINIMUM_NOT_MET: { status: 400, action: "message" },
  AI_CALL_FAILED: { status: 503, action: "retryLater" },
  DAILY_API_QUOTA_EXCEEDED: { status: 429, action: "limit" },
  TOO_MANY_REQUESTS: { status: 429, action: "retryLater" },
  SURVEY_ALREADY_SUBMITTED: { status: 409, action: "done" },
  /** 코스 요청 정보가 없거나 만료 — 다른 코스 보기 대신 처음부터. */
  COURSE_REQUEST_NOT_FOUND: { status: 404, action: "restart" },
  COURSE_RETRY_LIMIT_EXCEEDED: { status: 429, action: "limit" },
  COURSE_GENERATE_LIMIT_EXCEEDED: { status: 429, action: "limit" },
} as const satisfies Record<string, { status: number; action: ErrorAction }>;

export type BackendErrorCode = keyof typeof BACKEND_ERROR_CODES;

/** 표에 있는 백엔드 오류 코드인지. */
export function isBackendErrorCode(value: unknown): value is BackendErrorCode {
  return typeof value === "string" && Object.hasOwn(BACKEND_ERROR_CODES, value);
}

/**
 * 실패 응답 본문(`{ success: false, message, data: { code } }`)에서 표에 있는 코드만 꺼낸다.
 * @param json 응답 본문을 파싱한 값.
 * @returns 표에 있는 코드면 그 값, 아니면 undefined.
 */
export function pickApiCode(json: unknown): BackendErrorCode | undefined {
  if (typeof json !== "object" || json === null || !("data" in json)) {
    return undefined;
  }
  const { data } = json;
  if (typeof data !== "object" || data === null || !("code" in data)) {
    return undefined;
  }
  return isBackendErrorCode(data.code) ? data.code : undefined;
}
