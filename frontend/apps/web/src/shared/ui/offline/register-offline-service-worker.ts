/** 끊김 화면용 서비스 워커 주소(`public/sw.js`). */
export const OFFLINE_SERVICE_WORKER_URL = "/sw.js";

/**
 * 끊김 화면용 서비스 워커 등록 (issue #544).
 * 서비스 워커는 화면 이동이 네트워크 실패할 때만 미리 저장한 끊김 화면(`/offline.html`)을 돌려준다.
 * 지원하지 않는 브라우저 · 등록 실패는 조용히 넘긴다(끊기면 지금처럼 브라우저 화면).
 * @param container 등록할 서비스 워커 컨테이너(테스트용). 기본 navigator.serviceWorker.
 */
export function registerOfflineServiceWorker(
  container: Pick<ServiceWorkerContainer, "register"> | undefined = globalThis.navigator?.serviceWorker,
): void {
  if (!container) return;
  container.register(OFFLINE_SERVICE_WORKER_URL, { scope: "/" }).catch(() => {});
}
