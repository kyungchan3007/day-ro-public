import type { AuthSession } from "./session";

/**
 * 홈 생년월일 시트를 띄울지 (2026-12-10).
 * 회원이고 서버가 출생연도를 받아야 한다고 알릴 때(`birthYearRequired`)만, 이 탭에서 닫지 않았으면 띄운다.
 * 서버 기능이 꺼져 있으면 `birthYearRequired` 는 항상 false 라 시트는 뜨지 않는다.
 */
export function shouldOpenBirthYearSheet(session: AuthSession, dismissedInTab: boolean): boolean {
  if (dismissedInTab) return false;
  return session.authenticated && session.user?.birthYearRequired === true;
}
