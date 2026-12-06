import { BffRequestError } from "./bff-request-error";
import { BACKEND_ERROR_CODES, type ErrorAction } from "./error-codes";

/**
 * BFF 요청 실패 → 화면이 할 일 (오류 정리 3단계 단일 판단).
 * - 백엔드 코드가 있고 공용 표의 상태와 응답 상태가 같으면 표의 동작
 * - 코드가 없으면 상태로: 401 → `login` (BFF 가 직접 만든 로그인 필요 응답)
 * - 그 밖(네트워크 · 계약 오류 · 판단 불가)은 undefined — 화면 기본 처리
 * @param error 잡은 예외.
 */
export function errorActionOf(error: unknown): ErrorAction | undefined {
  if (!(error instanceof BffRequestError)) {
    return undefined;
  }
  if (error.code && BACKEND_ERROR_CODES[error.code].status === error.status) {
    return BACKEND_ERROR_CODES[error.code].action;
  }
  return error.status === 401 ? "login" : undefined;
}

/** 로그인으로 보내야 하는 실패인지(로그인 만료 · 탈퇴 계정). 탈퇴 저장값 정리는 `requestBff` 가 이미 알린다. */
export function needsLogin(error: unknown): boolean {
  const action = errorActionOf(error);
  return action === "login" || action === "withdrawn";
}
