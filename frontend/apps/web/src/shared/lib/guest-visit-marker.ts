import { STORAGE_KEYS } from "@/shared/config/storage-keys";
import { safeStorage } from "./safe-storage";
/**
 * 비회원 둘러보기 "이번 방문" 표시 (issue #244).
 * - 탭 전용 저장소(sessionStorage) 값 → 탭 · 브라우저를 닫으면 사라진다
 * - 판단 결과는 `<html data-guest-visit="on">` 으로 걸어 CSS 가 비회원 `/` 의 홈 · 시작 화면 중 하나를 보여준다
 * 판단은 features/onboarding 이 하고, 로그아웃(features/auth)도 지워야 해서 shared 에 둔다.
 */
export const GUEST_VISIT_STORAGE_KEY = STORAGE_KEYS.guestVisit;
export const GUEST_VISIT_ATTRIBUTE = "data-guest-visit";
/**
 * 둘러보기 중이던 탭의 방문이 끝났을 때(30분 미사용 · 24시간) window 에 보내는 이벤트.
 * 숨겨지는 비회원 홈의 열린 메뉴(body 포털이라 CSS 로 함께 숨지 않음)를 닫는 데 쓴다.
 */
export const GUEST_VISIT_ENDED_EVENT = "dayro:guest-visit-ended";

/** 이번 탭의 둘러보기 표시를 지운다(로그아웃 등). 저장소가 막힌 환경은 무시한다. */
export function clearGuestVisitMarker(): void {
  // 저장소 접근 불가: 지울 표시도 없다(safeStorage 가 실패를 삼킨다).
  safeStorage.remove("sessionStorage", GUEST_VISIT_STORAGE_KEY);
  document.documentElement.removeAttribute(GUEST_VISIT_ATTRIBUTE);
}

/**
 * 주소로 둘러보기를 시작하는 표시 (#515 D-16).
 * 만 14세 미만 안내 "계속하기"처럼 서버 화면이 다음 주소로 보낼 때 붙인다.
 * `<head>` 판단 스크립트가 화면을 그리기 전에 읽어 탭 표시를 남기고 주소에서 지운다 → 자바스크립트가 준비되기 전에 눌러도 비회원 `/` 가 홈을 보여 준다.
 */
export const GUEST_BROWSE_PARAM = "guest";

/** 이동 경로에 둘러보기 시작 표시를 붙인다(해시는 그대로 뒤에 둔다). */
export function withGuestBrowseParam(path: string): string {
  const hashAt = path.indexOf("#");
  const base = hashAt === -1 ? path : path.slice(0, hashAt);
  const hash = hashAt === -1 ? "" : path.slice(hashAt);
  return `${base}${base.includes("?") ? "&" : "?"}${GUEST_BROWSE_PARAM}=1${hash}`;
}
