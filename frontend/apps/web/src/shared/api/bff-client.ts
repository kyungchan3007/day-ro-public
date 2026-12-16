import { AUTH_ERROR_HEADER, MEMBER_TERMINATED_CODE, STORAGE_RESET_EVENT, STORAGE_RESET_HEADER } from "./auth/auth-cookies";
import { ROUTES } from "@/shared/config/routes";
import { BffRequestError } from "./bff-request-error";
import { pickApiCode, type BackendErrorCode } from "./error-codes";

/** 응답 스키마가 갖춰야 할 최소 모양. zod 스키마가 그대로 들어간다. */
interface BffResponseSchema<T> {
  parse: (data: unknown) => T;
}

/**
 * JSON 본문을 보내는 BFF 요청 옵션(issue #561). 코스 저장 · 상황 입력 · 찜 수정 · 생년월일 · 문의가 함께 쓴다.
 * 다른 fetch 옵션(cache 등)은 펼쳐서 더한다: `{ ...jsonRequestInit("POST", body), cache: "no-store" }`.
 */
export function jsonRequestInit(method: "POST" | "PUT", body: unknown): RequestInit {
  return {
    method,
    headers: { Accept: "application/json", "Content-Type": "application/json" },
    body: JSON.stringify(body),
  };
}

export interface RequestBffOptions<T> {
  /** 성공 응답을 검증할 스키마. */
  schema: BffResponseSchema<T>;
  /**
   * 실패 응답을 호출부의 예외로 바꾼다.
   * @param status HTTP 상태.
   * @param body 파싱한 본문. JSON 이 아니거나 읽지 못했으면 null.
   */
  toError: (status: number, body: unknown) => Error;
  /**
   * 실패 본문이 필요 없으면 true. 본문을 기다리지 않고 `toError(status, null)` 을 던진다.
   * 끝나지 않는 실패 본문이 로그아웃 · 세션 조회 같은 요청을 붙잡지 않게 한다.
   */
  skipFailureBody?: boolean;
}

/** 본문을 text 로 한 번 읽어 JSON 으로 파싱한다. HTML 차단 페이지 · 빈 본문 · 읽기 실패는 null. */
async function readJsonBody(response: Response): Promise<unknown> {
  try {
    return JSON.parse(await response.text()) as unknown;
  } catch {
    return null;
  }
}

/** 실패 예외가 공통 기반(`BffRequestError`)이면 백엔드 오류 코드를 붙인다. 기능별 하위 클래스는 손대지 않는다. */
function withCode(error: Error, code: BackendErrorCode | undefined): Error {
  if (code && error instanceof BffRequestError) error.code = code;
  return error;
}

/**
 * 브라우저에서 BFF 를 호출하는 공통 흐름 (issue #350).
 * fetch → 본문 안전 파싱 → ok 검사 → 스키마 검증. fetch 자체의 네트워크 오류는 그대로 전파한다.
 * 실패 본문의 `data.code`(백엔드 오류 코드)는 `BffRequestError.code` 로 붙는다.
 * @param url BFF 경로.
 * @param init fetch 옵션. 그대로 전달한다.
 * @param options 응답 스키마와 실패 변환.
 * @returns 검증한 응답.
 * @throws 실패 응답이면 `toError` 결과, 성공 본문이 계약과 다르면 스키마 오류.
 */
export async function requestBff<T>(
  url: string,
  init: RequestInit,
  { schema, toError, skipFailureBody = false }: RequestBffOptions<T>,
): Promise<T> {
  const response = await fetch(url, init);

  // 탈퇴 계정 · 앱 내 탈퇴 성공 응답(issue #391 PR4b): 브라우저 저장값 정리를 바로 알린다. 정리 자체는 auth 쪽이 맡는다.
  if (response.headers.get(STORAGE_RESET_HEADER) === "1" && typeof window !== "undefined") {
    window.dispatchEvent(new Event(STORAGE_RESET_EVENT));
  }

  if (response.status === 403 && response.headers.get(AUTH_ERROR_HEADER) === MEMBER_TERMINATED_CODE) {
    if (typeof window !== "undefined") window.location.replace(ROUTES.terminated);
    throw withCode(toError(response.status, null), "MEMBER_TERMINATED");
  }

  if (!response.ok && skipFailureBody) {
    throw toError(response.status, null);
  }

  const body = await readJsonBody(response);

  if (!response.ok) {
    throw withCode(toError(response.status, body), pickApiCode(body));
  }

  return schema.parse(body);
}
