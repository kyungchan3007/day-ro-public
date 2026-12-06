import type { AuthSession } from "@/features/auth";
import { STORAGE_KEYS } from "@/shared/config/storage-keys";
import { safeStorage } from "@/shared/lib/safe-storage";

/**
 * 코스 생성 전 확인 단계 판단 (2026-12-05).
 * - login: 비로그인 → 로그인 후 이 단계로 돌아온다(코스 생성은 로그인 필수)
 * - birth_year: 서버가 출생연도를 받아야 한다고 알렸고(`birthYearRequired`), 이 탭에서 건너뛰지 않음
 * - proceed: 바로 코스 생성(로딩)
 * 서버 기능이 꺼져 있으면 `birthYearRequired` 는 항상 false 라 생년월일 화면은 뜨지 않는다.
 */
export type CourseGateDecision = "login" | "birth_year" | "proceed";

export function decideCourseGate(session: AuthSession, birthYearSkipped: boolean): CourseGateDecision {
  if (!session.authenticated || !session.user) return "login";
  if (session.user.birthYearRequired === true && !birthYearSkipped) return "birth_year";
  return "proceed";
}

const SKIPPED_VALUE = "1";

/** 이 탭에서 생년월일 입력을 건너뛰었는지. 다른 탭 · 새 세션에서는 다시 묻는다. */
export function readBirthYearSkipped(): boolean {
  return safeStorage.read("sessionStorage", STORAGE_KEYS.birthYearSkipped) === SKIPPED_VALUE;
}

/** 생년월일 입력 건너뛰기를 이 탭에 기록한다(생년월일 값은 남기지 않는다). */
export function markBirthYearSkipped(): void {
  safeStorage.write("sessionStorage", STORAGE_KEYS.birthYearSkipped, SKIPPED_VALUE);
}
