import type { BackendErrorCode } from "./error-codes";

/**
 * BFF 요청 실패 공통 기반 (역할분담 7단계).
 * 각 기능은 자기 하위 클래스(이름 · 생성자 그대로)를 두고 이 클래스를 상속한다 — `instanceof 하위클래스` 판단과
 * 오류 이름(`name`, 로그 · 분석에 남는 값)은 바뀌지 않는다. 화면 문구는 `message` 가 아니라 상태로 고른다.
 */
export class BffRequestError extends Error {
  status: number;
  /** BFF 가 전달한 백엔드 오류 코드(공용 표에 있는 것만). `requestBff` 가 붙인다(오류 정리 2단계). */
  code?: BackendErrorCode;

  /**
   * @param name 하위 클래스 이름(번들 압축에도 남도록 문자열로 받는다).
   * @param status HTTP 상태.
   * @param message 개발용 메시지.
   */
  constructor(name: string, status: number, message: string) {
    super(message);
    this.name = name;
    this.status = status;
  }
}

/**
 * 상태별 화면 문구 고르기 — 표에 있는 상태면 그 문구, 없거나 상태를 모르면 기본 문구.
 * @param status HTTP 상태(네트워크 실패 등 응답이 없으면 null).
 * @param byStatus 상태 → 문구.
 * @param fallback 그 밖의 문구.
 */
export function pickStatusMessage(
  status: number | null,
  byStatus: Readonly<Partial<Record<number, string>>>,
  fallback: string,
): string {
  return (status !== null && Object.hasOwn(byStatus, status) ? byStatus[status] : undefined) ?? fallback;
}
