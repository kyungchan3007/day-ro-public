import "server-only";

import {
  courseDetailResponseSchema,
  courseDeleteResponseSchema,
  courseSummaryListResponseSchema,
  courseSaveResponseSchema,
  courseUpdateResponseSchema,
  type CourseDetailResponse,
  type CourseDeleteResponse,
  type CourseSummaryListResponse,
  type CourseSaveRequest,
  type CourseSaveResponse,
  type CourseUpdateRequest,
  type CourseUpdateResponse,
} from "../openapi/dayro.openapi";
import { BackendApiError, toBackendApiError } from "../backend/backend-error";
import type { BackendErrorCode } from "../error-codes";
import { bearerAuthorization, requestBackend } from "../backend/backend-request";
import { BFF_MESSAGES } from "../bff-messages";
import { BACKEND_ENDPOINTS, backendCourseDetailPath } from "../backend/backend-endpoints";
import { isUuid } from "@/shared/lib/uuid";

/** 로그인 토큰을 붙여 JSON 본문을 보내는 백엔드 요청 옵션(저장 · 수정이 함께 씀, issue #561). */
function bearerJsonInit(method: "POST" | "PUT", accessToken: string, body: unknown): RequestInit {
  return {
    method,
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      ...bearerAuthorization(accessToken),
    },
    body: JSON.stringify(body),
  };
}

/** 저장 코스 백엔드 오류. 공통 `BackendApiError`와 같으며 기존 import 이름을 유지한다. */
export class BackendCourseRequestError extends BackendApiError {
  constructor(status: number, message: string, code?: BackendErrorCode) {
    super(status, message, code);
    this.name = "BackendCourseRequestError";
  }
}

/** 백엔드 오류 응답을 저장 코스 오류로 바꾼다(문구·상태 규칙은 `toBackendApiError`와 같다). */
function toCourseRequestError(response: Response, json: unknown, fallbackMessage: string) {
  const error = toBackendApiError(response, json, fallbackMessage);
  // 코드도 넘겨야 탈퇴(MEMBER_WITHDRAWN) · 해지 같은 계정 상태를 구분할 수 있다(issue #391 PR4b).
  return new BackendCourseRequestError(error.status, error.message, error.code);
}

/** 저장 코스 호출 공통 처리. 오류는 `BackendCourseRequestError` 로 던진다. */
function requestBackendCourse<T>(
  pathname: string,
  init: RequestInit,
  parse: (json: unknown) => T,
  fallbackMessage: string,
): Promise<T> {
  return requestBackend(pathname, init, parse, fallbackMessage, { toError: toCourseRequestError });
}

/**
 * 저장 코스 상세·수정·삭제 경로를 만든다.
 * id 를 UUID 형식으로 검증하고 인코딩해, `../auth/withdraw` 같은 값이 다른 백엔드 API 경로로
 * 정규화되는 것을 막는다(issue #139 S3). 형식이 아니면 400 으로 거절한다.
 * @param courseId 라우트 파라미터로 받은 저장 코스 id.
 */
export function buildCourseDetailPath(courseId: string): string {
  if (!isUuid(courseId)) {
    throw new BackendCourseRequestError(400, BFF_MESSAGES.course.invalidRequest);
  }
  return backendCourseDetailPath(courseId);
}

/**
 * 인증된 사용자의 저장 코스 생성 요청을 외부 백엔드에 전달한다.
 * access token 으로 Authorization 헤더를 만들고 백엔드 저장 응답 계약을 검증한다.
 */
export async function saveCourseWithBackendAccessToken(
  accessToken: string,
  request: CourseSaveRequest,
): Promise<CourseSaveResponse> {
  return requestBackendCourse(
    BACKEND_ENDPOINTS.courses,
    bearerJsonInit("POST", accessToken, request),
    (json) => courseSaveResponseSchema.parse(json),
    BFF_MESSAGES.course.saveFailed,
  );
}

/**
 * 인증된 사용자의 저장 코스 목록 조회를 외부 백엔드에 전달한다.
 * access token 으로 Authorization 헤더를 만들고 백엔드 목록 응답 계약을 검증한다.
 */
export async function fetchCoursesWithBackendAccessToken(
  accessToken: string,
): Promise<CourseSummaryListResponse> {
  return requestBackendCourse(
    BACKEND_ENDPOINTS.courses,
    {
      method: "GET",
      headers: {
        Accept: "application/json",
        ...bearerAuthorization(accessToken),
      },
    },
    (json) => courseSummaryListResponseSchema.parse(json),
    BFF_MESSAGES.course.listFailed,
  );
}

/**
 * 인증된 사용자의 저장 코스 상세 조회를 외부 백엔드에 전달한다.
 * access token 으로 Authorization 헤더를 만들고 상세 응답 계약을 검증한다.
 */
export async function fetchCourseDetailWithBackendAccessToken(
  accessToken: string,
  courseId: string,
): Promise<CourseDetailResponse> {
  return requestBackendCourse(
    buildCourseDetailPath(courseId),
    {
      method: "GET",
      headers: {
        Accept: "application/json",
        ...bearerAuthorization(accessToken),
      },
    },
    (json) => courseDetailResponseSchema.parse(json),
    BFF_MESSAGES.course.detailFailed,
  );
}

/**
 * 인증된 사용자의 저장 코스 수정 요청을 외부 백엔드에 전달한다.
 * access token 으로 Authorization 헤더를 만들고 수정 응답 계약을 검증한다.
 */
export async function updateCourseWithBackendAccessToken(
  accessToken: string,
  courseId: string,
  request: CourseUpdateRequest,
): Promise<CourseUpdateResponse> {
  return requestBackendCourse(
    buildCourseDetailPath(courseId),
    bearerJsonInit("PUT", accessToken, request),
    (json) => courseUpdateResponseSchema.parse(json),
    BFF_MESSAGES.course.updateFailed,
  );
}

/**
 * 인증된 사용자의 저장 코스 삭제 요청을 외부 백엔드에 전달한다.
 * access token 으로 Authorization 헤더를 만들고 void 삭제 응답 계약을 검증한다.
 */
export async function deleteCourseWithBackendAccessToken(
  accessToken: string,
  courseId: string,
): Promise<CourseDeleteResponse> {
  return requestBackendCourse(
    buildCourseDetailPath(courseId),
    {
      method: "DELETE",
      headers: {
        Accept: "application/json",
        ...bearerAuthorization(accessToken),
      },
    },
    (json) => courseDeleteResponseSchema.parse(json),
    BFF_MESSAGES.course.deleteFailed,
  );
}
