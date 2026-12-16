import { networkStatic } from "@/shared/static/network";

/**
 * 브라우저가 네트워크에 연결되어 있지 않은지 (issue #544).
 * `navigator.onLine` 이 false 일 때만 끊김으로 본다 — 연결은 됐는데 서버가 안 받는 경우(500 · 서버 다운)는
 * 기존 실패 문구를 그대로 쓰도록 오류 모양으로 추측하지 않는다.
 * @param nav 검사할 navigator. 서버(없음)에서는 연결된 것으로 본다.
 */
export function isBrowserOffline(nav: Pick<Navigator, "onLine"> | undefined = globalThis.navigator): boolean {
  return nav?.onLine === false;
}

/**
 * 요청 실패 때 보여 줄 문구 — 끊긴 상태면 "인터넷 연결을 확인해 주세요", 아니면 기능별 문구(시안 30 ②).
 * @param fallback 연결된 상태의 기능별 실패 문구.
 * @param nav 검사할 navigator(테스트용).
 */
export function failureMessageFor(fallback: string, nav?: Pick<Navigator, "onLine">): string {
  return isBrowserOffline(nav ?? globalThis.navigator) ? networkStatic.failure : fallback;
}
