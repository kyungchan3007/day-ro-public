import { $ZodError } from "zod/v4/core";
import { failureMessageFor, isBrowserOffline } from "./network-failure";

/**
 * BFF 실패 응답 JSON 에서 사용자용 `message` 문자열만 꺼낸다 (브라우저 · 서버 공용 순수 함수, issue #314).
 * 코스 저장 · 찜 수정 · 찜 삭제 · 코스 생성 요청이 같은 판별을 각자 적던 것을 묶었다.
 */
export interface PickApiMessageOptions {
  /** 앞뒤 공백을 지우고, 비었으면 문구 없음으로 본다. */
  trimNonBlank?: boolean;
  /** 이 길이를 넘으면 HTML 등 예상 밖 본문으로 보고 버린다. */
  maxLength?: number;
}

/**
 * @param json 응답 본문을 파싱한 값.
 * @returns `message` 가 조건에 맞는 문자열이면 그 값, 아니면 undefined.
 */
export function pickApiMessage(json: unknown, options: PickApiMessageOptions = {}): string | undefined {
  if (typeof json !== "object" || json === null || !("message" in json)) {
    return undefined;
  }
  const { message } = json;
  if (typeof message !== "string") {
    return undefined;
  }
  if (options.maxLength !== undefined && message.length > options.maxLength) {
    return undefined;
  }
  if (options.trimNonBlank) {
    const trimmed = message.trim();
    return trimmed.length > 0 ? trimmed : undefined;
  }
  return message;
}

const HANGUL = /[가-힣]/;

/**
 * 문구에 한글이 있는지 — 사용자에게 보여도 되는 한국어 안내인지 가르는 공용 기준.
 * 백엔드 검증 실패는 영어 기본 문구(`must not be blank` 등)라 이 기준으로 걸러 낸다.
 */
export function hasHangul(text: string): boolean {
  return HANGUL.test(text);
}

/**
 * 실패 예외 → 화면에 보여 줄 문구 (BFF 호출 공용, 코스 저장 · 저장 코스 수정).
 * - 계약 검사(zod) 오류는 JSON 원문 · 영어라 보여 주지 않는다(한국어 커스텀 문구가 섞여도 JSON 이라 숨긴다).
 * - 믿을 수 있는 오류(BFF 응답 오류 등, `isTrusted`)의 문구가 한국어면 그대로 — 백엔드 한국어 비즈니스 안내를 살린다.
 * - 그 밖(영어 검증 문구 · 네트워크 오류 등)은 `fallback`.
 * - 끊긴 상태(navigator.onLine false)면 무엇이든 "인터넷 연결을 확인해 주세요"(시안 30 · issue #544).
 * @param error 잡은 예외.
 * @param fallback 기본 실패 문구.
 * @param isTrusted 문구를 그대로 보여도 되는 예외인지.
 */
export function pickUserFacingErrorMessage(
  error: unknown,
  fallback: string,
  isTrusted: (error: Error) => boolean,
): string {
  if (isBrowserOffline()) return failureMessageFor(fallback);
  if (error instanceof $ZodError) return fallback;
  if (error instanceof Error && isTrusted(error) && hasHangul(error.message)) return error.message;
  return fallback;
}
