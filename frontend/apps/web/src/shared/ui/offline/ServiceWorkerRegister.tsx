"use client";

import { useOfflineServiceWorker } from "./useOfflineServiceWorker";

/** 끊김 화면용 서비스 워커를 등록한다(시안 30 ① · issue #544). 그리는 것은 없다. */
export function ServiceWorkerRegister() {
  useOfflineServiceWorker();
  return null;
}
