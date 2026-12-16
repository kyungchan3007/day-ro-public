"use client";

import { useSyncExternalStore } from "react";

function subscribe(onChange: () => void): () => void {
  window.addEventListener("online", onChange);
  window.addEventListener("offline", onChange);
  return () => {
    window.removeEventListener("online", onChange);
    window.removeEventListener("offline", onChange);
  };
}

/**
 * 지금 네트워크에 연결되어 있는지 (issue #544). online · offline 이벤트로 바뀔 때마다 다시 그린다.
 * 서버 렌더 · 첫 그림은 연결됨으로 본다(끊긴 채 처음 열면 끊김 화면이 대신 뜬다).
 */
export function useOnlineStatus(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => navigator.onLine,
    () => true,
  );
}
