"use client";

import { useState, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import { safeStorage } from "@/shared/lib/safe-storage";
import { TERMINATION_NOTICE_COOKIE_NAME } from "@/shared/api/auth/auth-cookies";
import { formatTerminationScheduledAt, readTerminationNoticeCookie, shouldShowTerminationNotice, TERMINATION_NOTICE_KEY } from "../../model/termination";
import { ROUTES } from "@/shared/config/routes";
import { findCookiePart } from "../../lib/browser-cookie";

/** 문자열 snapshot은 쿠키가 같으면 동일하다. SSR/초기 hydration에서는 안내를 숨긴다. */
function getSnapshot() {
  try {
    return findCookiePart(document.cookie, TERMINATION_NOTICE_COOKIE_NAME) ?? "";
  } catch { return ""; }
}
const getServerSnapshot = () => "";

/** 네트워크 없이 쿠키 변경만 확인한다. 서버 응답으로 바뀐 쿠키는 다음 확인/포커스/이동 때 반영한다. */
function subscribe(onChange: () => void) {
  const timer = window.setInterval(onChange, 30_000);
  window.addEventListener("focus", onChange);
  window.addEventListener("pageshow", onChange);
  document.addEventListener("visibilitychange", onChange);
  return () => {
    window.clearInterval(timer);
    window.removeEventListener("focus", onChange);
    window.removeEventListener("pageshow", onChange);
    document.removeEventListener("visibilitychange", onChange);
  };
}

/** 표시 쿠키만 읽는다. 세션 조회/fetch를 시작하지 않는다. */
export function useTerminationNotice() {
  const pathname = usePathname();
  const cookie = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const notice = readTerminationNoticeCookie(cookie);
  const enabled = pathname !== ROUTES.terminated && pathname !== `${ROUTES.terminated}/`;
  const [dismissed, setDismissed] = useState<string | null>(null);
  const scheduledAt = notice?.scheduledAt;
  return {
    open: enabled && shouldShowTerminationNotice(
      Boolean(notice), scheduledAt, dismissed ?? safeStorage.read("sessionStorage", TERMINATION_NOTICE_KEY),
    ),
    scheduledAtText: formatTerminationScheduledAt(scheduledAt),
    reason: notice?.reason,
    onClose: () => {
      if (!scheduledAt) return;
      safeStorage.write("sessionStorage", TERMINATION_NOTICE_KEY, scheduledAt);
      setDismissed(scheduledAt);
    },
  };
}
