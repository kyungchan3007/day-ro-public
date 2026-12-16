"use client";

import { useEffect } from "react";

import { registerOfflineServiceWorker } from "./register-offline-service-worker";

/** 끊김 화면용 서비스 워커를 한 번 등록한다(시안 30 ① · issue #544). */
export function useOfflineServiceWorker(): void {
  useEffect(() => {
    registerOfflineServiceWorker();
  }, []);
}
