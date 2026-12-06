import { TERMINATION_NOTICE_COOKIE_NAME, TERMINATION_NOTICE_REASON_MAX_LENGTH } from "@/shared/api/auth/auth-cookies";
import { STORAGE_KEYS, STORAGE_KEY_PREFIXES } from "@/shared/config/storage-keys";
import { cookieNames, findCookieValue } from "../lib/browser-cookie";

/** 같은 탭에서 확인한 예정 시각. 사유나 개인정보는 저장하지 않는다. */
export const TERMINATION_NOTICE_KEY = STORAGE_KEYS.terminationNoticeDismissed;

/** 데이로 저장 키 전부(원본 `shared/config/storage-keys`). 다른 출처/서비스의 저장값은 지우지 않는다. */
export const DAYRO_STORAGE_KEYS: readonly string[] = Object.values(STORAGE_KEYS);
export const DAYRO_STORAGE_PREFIXES: readonly string[] = Object.values(STORAGE_KEY_PREFIXES);

/** Storage를 주입받아 키 목록만 정리한다. 쿠키/인증 만료 판정은 맡지 않는다. */
export function clearDayroStorage(storage: Pick<Storage, "length" | "key" | "removeItem">): void {
  const keys = new Set<string>(DAYRO_STORAGE_KEYS);
  try {
    for (let i = 0; i < storage.length; i++) {
      const key = storage.key(i);
      if (key && DAYRO_STORAGE_PREFIXES.some((prefix) => key.startsWith(prefix))) keys.add(key);
    }
  } catch { /* 열거가 막혀도 고정 키 삭제를 시도한다. */ }
  for (const key of keys) {
    try { storage.removeItem(key); } catch { /* 한 키의 실패가 나머지 정리를 막지 않는다. */ }
  }
}

/**
 * localStorage · sessionStorage 양쪽의 데이로 저장값을 지운다. 저장소 접근이 막힌 쪽은 건너뛴다.
 * 해지 화면 정리와 탈퇴 표시 정리가 같은 순서 · 예외 처리를 쓴다.
 */
export function clearDayroStorageAreas(): void {
  for (const area of ["localStorage", "sessionStorage"] as const) {
    try {
      clearDayroStorage(window[area]);
    } catch {
      // 저장소가 막혀 있어도 이어서 진행한다(안내 표시 · 표시 쿠키 삭제).
    }
  }
}

/** UTC Instant를 기기 시간대와 무관하게 KST로 표시한다. 잘못된 날짜는 안내하지 않는다. */
export function formatTerminationScheduledAt(value?: string | null): string {
  if (!value || !Number.isFinite(Date.parse(value))) return "";
  const parts = new Intl.DateTimeFormat("ko-KR", {
    timeZone: "Asia/Seoul", year: "numeric", month: "2-digit", day: "2-digit",
    weekday: "short", hour: "numeric", minute: "2-digit", hour12: true,
  }).formatToParts(new Date(value));
  const part = (type: Intl.DateTimeFormatPartTypes) => parts.find((p) => p.type === type)?.value ?? "";
  return `${part("year")}.${part("month")}.${part("day")} (${part("weekday")}) ${part("dayPeriod")} ${part("hour")}:${part("minute")}`;
}

/** 서버가 내려준 예정 상태만 안내한다. 브라우저 시계로 해지를 추측하지 않는다. */
export function shouldShowTerminationNotice(authenticated: boolean, scheduledAt: string | null | undefined, dismissed: string | null): boolean {
  return authenticated && Boolean(formatTerminationScheduledAt(scheduledAt)) && scheduledAt !== dismissed;
}

/** 표시 쿠키는 신뢰하지 않는다. 파싱 실패/잘못된 날짜는 안내를 숨기며 인증 판단에는 사용하지 않는다. */
export function readTerminationNoticeCookie(cookie: string): { scheduledAt: string; reason: string } | null {
  const raw = findCookieValue(cookie, TERMINATION_NOTICE_COOKIE_NAME);
  if (!raw) return null;
  try {
    const value: unknown = JSON.parse(decodeURIComponent(raw));
    if (typeof value !== "object" || value === null || !("scheduledAt" in value) ||
      typeof value.scheduledAt !== "string" || !formatTerminationScheduledAt(value.scheduledAt)) return null;
    const reason = "reason" in value && typeof value.reason === "string" ? value.reason : "";
    return { scheduledAt: value.scheduledAt, reason: Array.from(reason).slice(0, TERMINATION_NOTICE_REASON_MAX_LENGTH).join("") };
  } catch { return null; }
}

/**
 * 저장값 정리 표시 쿠키 중 이 페이지에서 인정할 이름을 찾는다(issue #391 PR4b). 값은 보지 않는다.
 * HTTPS 페이지는 `__Host-` 이름만 인정해 다른 서브도메인이 심은 같은 이름 쿠키를 무시한다.
 * @param cookieHeader `document.cookie` 문자열.
 * @param names 인정할 쿠키 이름(우선순위 순).
 * @returns 찾은 이름, 없으면 null.
 */
export function findStorageResetMarker(cookieHeader: string, names: readonly string[]): string | null {
  const present = cookieNames(cookieHeader);
  return names.find((name) => present.has(name)) ?? null;
}
