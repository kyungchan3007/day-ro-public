"use client";

import { useEffect, useSyncExternalStore } from "react";

import {
  STORAGE_RESET_COOKIE_NAME,
  STORAGE_RESET_EVENT,
  STORAGE_RESET_SECURE_COOKIE_NAME,
} from "@/shared/api/auth/auth-cookies";

import { clearDayroStorageAreas, findStorageResetMarker } from "../../model/termination";
import { expireBrowserCookie } from "../../lib/browser-cookie";

/** HTTPS 페이지는 `__Host-` 이름만, http 로컬 개발은 두 이름 모두 인정한다. */
function acceptedNames(): readonly string[] {
  return window.location.protocol === "https:"
    ? [STORAGE_RESET_SECURE_COOKIE_NAME]
    : [STORAGE_RESET_SECURE_COOKIE_NAME, STORAGE_RESET_COOKIE_NAME];
}

/** 인정한 표시 쿠키 이름. 문자열 snapshot 이라 같은 상태면 다시 그리지 않는다. */
function getSnapshot() {
  try {
    return findStorageResetMarker(document.cookie, acceptedNames()) ?? "";
  } catch {
    return "";
  }
}
const getServerSnapshot = () => "";

/** 백엔드 요청 없이 표시 쿠키만 다시 읽는다. bff-client 이벤트 · 탭 복귀 · 페이지 진입 때 확인한다. */
function subscribe(onChange: () => void) {
  window.addEventListener(STORAGE_RESET_EVENT, onChange);
  window.addEventListener("focus", onChange);
  window.addEventListener("pageshow", onChange);
  document.addEventListener("visibilitychange", onChange);
  return () => {
    window.removeEventListener(STORAGE_RESET_EVENT, onChange);
    window.removeEventListener("focus", onChange);
    window.removeEventListener("pageshow", onChange);
    document.removeEventListener("visibilitychange", onChange);
  };
}

/** 표시 쿠키를 지운다. 같은 이름 · 경로(· `__Host-` 는 Secure)로 만료시켜야 브라우저가 지운다. */
function expireMarker(name: string) {
  expireBrowserCookie(name, {
    secure: name === STORAGE_RESET_SECURE_COOKIE_NAME || window.location.protocol === "https:",
  });
}

/**
 * 브라우저 데이로 저장값 정리 (issue #391 PR4b).
 * 서버가 탈퇴 계정(`MEMBER_WITHDRAWN`) · 앱 내 탈퇴 성공 때 심은 표시 쿠키를 보면 데이로 저장 키를 지우고 표시를 없앤다.
 * 일반 만료(INVALID_TOKEN)에서는 서버가 표시를 심지 않아 저장값이 남는다(#181). 기기 식별 쿠키는 건드리지 않는다.
 */
export function useStorageReset() {
  const marked = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  useEffect(() => {
    if (!marked) return;
    // 저장소가 막혀 있어도 표시는 지워 같은 정리를 반복하지 않는다.
    clearDayroStorageAreas();
    try {
      expireMarker(marked);
    } catch {
      // 쿠키 쓰기가 막히면 다음 확인 때 다시 시도한다.
    }
    window.dispatchEvent(new Event(STORAGE_RESET_EVENT));
  }, [marked]);
}
