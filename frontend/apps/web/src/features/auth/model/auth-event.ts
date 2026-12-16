import { getAnalyticsConfig, type AnalyticsContext } from "@/shared/analytics";
import { enqueueEvent } from "@/shared/analytics/runtime/runtime";
import { safeStorage } from "@/shared/lib/safe-storage";
import { AUTH_EVENT_COOKIE_NAME } from "@/shared/api/auth/auth-cookies";
import { STORAGE_KEY_PREFIXES } from "@/shared/config/storage-keys";
import { expireBrowserCookie, findCookieValue } from "../lib/browser-cookie";

export const AUTH_EVENT_COOKIE = AUTH_EVENT_COOKIE_NAME;

const memory = new Map<string, {
  ga: boolean;
  meta: boolean;
}>();

/**
 * 로그인 신호를 검증하고 중복 확인 → 벤더 제출 → 소비 기록 → 쿠키 삭제 순서로 소비한다.
 * @param context 예약 시 캡처한 이벤트 발생 문맥.
 * @returns 없음. 쿠키·저장소·벤더 오류는 인증 흐름에 전파하지 않는다.
 */
export function consumeAuthEvent(context: AnalyticsContext): void {
  try {
    const raw = findCookieValue(document.cookie, AUTH_EVENT_COOKIE);
    if (!raw) {
      return;
    }
    const event = JSON.parse(decodeURIComponent(raw));
    const clear = () => {
      expireBrowserCookie(AUTH_EVENT_COOKIE);
    };
    if (
      !event ||
      !["sign_up", "login"].includes(event.type) ||
      typeof event.eventId !== "string" ||
      !/^[a-zA-Z0-9-]{1,100}$/.test(event.eventId)
    ) {
      clear();
      return;
    }
    const key = `${STORAGE_KEY_PREFIXES.authConsumed}${event.eventId}`;
    let previous = memory.get(key) || {
      ga: false,
      meta: false
    };
    try {
      const stored = JSON.parse(safeStorage.read("sessionStorage", key) || "null");
      if (stored) {
        previous = {
          ga: previous.ga || stored.ga === true,
          meta: previous.meta || stored.meta === true,
        };
      }
    } catch {
      // Corrupt record: in-memory fallback.
    }
    const result = enqueueEvent(event.type, {
      method: "kakao"
    }, context, previous);
    const consumed = {
      ga: previous.ga || result.ga,
      meta: previous.meta || result.meta
    };
    memory.set(key, consumed);
    // In-memory fallback for denied storage.
    safeStorage.writeJson("sessionStorage", key, consumed);
    const config = getAnalyticsConfig();
    if ((!config.gaId || consumed.ga) && (!config.metaId || consumed.meta)) {
      clear();
    }
  } catch {
    // Corrupt cookies must not affect authentication.
  }
}
