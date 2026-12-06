import { BFF_ENDPOINTS } from "@/shared/api/endpoints";
import {
  ACCESS_TOKEN_COOKIE_NAME,
  AGE_CONFIRMED_COOKIE_NAME,
  MEMBER_SEEN_COOKIE_NAME,
  REFRESH_TOKEN_COOKIE_NAME,
} from "@/shared/api/auth/auth-cookies";
import { encodeNextPathParam } from "@/shared/lib/next-path-param";
import { ROUTES } from "@/shared/config/routes";

/**
 * 만 14세 확인 게이트 규칙 (issue #324).
 *
 * 카카오 로그인 전에는 사용자를 알 수 없으므로 브라우저 신호로만 판단한다.
 * 증빙은 백엔드 저장값이고, 쿠키는 체크값 전달 · 표시 판단에만 쓴다.
 */
export const AGE_CHECK_PATH = ROUTES.ageCheck;
/** 카카오 시작 경로에서 "이미 회원이에요"를 나타내는 쿼리. 신규 회원은 백엔드가 거절한다. */
export const AGE_CHECK_ENTRY_PARAM = "entry";
export const AGE_CHECK_MEMBER_ENTRY = "member";

export type AgeCheckIntent = "login" | "browse";
export type AgeCheckAnswer = "14_or_older" | "under_14";
export type AgeCheckResult = "under14";
/**
 * 확인 화면 안내 상태.
 * - confirm_required: 가입 기록이 없는데 확인 없이 카카오를 거쳐 돌아옴("이미 회원이에요" 등).
 * - verification_expired: 생년월일 확인값을 들고 갔지만 백엔드가 만료로 거절함(issue #391).
 */
export type AgeCheckNotice = "confirm_required" | "verification_expired";
/** 가입 확인 제출 오류(issue #391). 입력값은 URL 에 싣지 않고 이 코드만 싣는다. */
export type SignupCheckError = "birth_date_invalid" | "agreement_required" | "verification_failed";

export interface AgeCheckSignals {
  hasAccessToken: boolean;
  hasRefreshToken: boolean;
  hasMemberSeen: boolean;
  hasAgeConfirmed: boolean;
}

/** `NextRequest.cookies` · `cookies()` 가 공통으로 가진 읽기 형태. */
interface CookieReader {
  get(name: string): { value: string } | undefined;
}

/** 쿠키에서 확인 화면 판단에 쓰는 신호를 읽는다. */
export function readAgeCheckSignals(cookies: CookieReader): AgeCheckSignals {
  return {
    hasAccessToken: Boolean(cookies.get(ACCESS_TOKEN_COOKIE_NAME)?.value),
    hasRefreshToken: Boolean(cookies.get(REFRESH_TOKEN_COOKIE_NAME)?.value),
    hasMemberSeen: cookies.get(MEMBER_SEEN_COOKIE_NAME)?.value === "1",
    hasAgeConfirmed: cookies.get(AGE_CONFIRMED_COOKIE_NAME)?.value === "1",
  };
}

/** 세션 · 로그인 표시 · 체크값이 모두 없을 때만 확인 화면을 보여 준다. */
export function needsAgeCheck(signals: AgeCheckSignals): boolean {
  return !(
    signals.hasAccessToken ||
    signals.hasRefreshToken ||
    signals.hasMemberSeen ||
    signals.hasAgeConfirmed
  );
}

/** 쿼리 값을 intent 로 읽는다. 모르는 값은 카카오로 보내지 않도록 둘러보기로 본다. */
export function parseAgeCheckIntent(value: unknown): AgeCheckIntent {
  return value === "login" ? "login" : "browse";
}

/** 제출 값을 답변으로 읽는다. 모르는 값은 null. */
export function parseAgeCheckAnswer(value: unknown): AgeCheckAnswer | null {
  return value === "14_or_older" || value === "under_14" ? value : null;
}

/** 쿼리 · 제출 값을 안내 상태로 읽는다. 모르는 값은 undefined. */
export function parseAgeCheckNotice(value: unknown): AgeCheckNotice | undefined {
  return value === "confirm_required" || value === "verification_expired" ? value : undefined;
}

/** 쿼리 값을 가입 확인 오류로 읽는다. 모르는 값은 undefined. */
export function parseSignupCheckError(value: unknown): SignupCheckError | undefined {
  return value === "birth_date_invalid" || value === "agreement_required" || value === "verification_failed"
    ? value
    : undefined;
}

/**
 * 입력한 생년월일을 백엔드 형식(YYYY-MM-DD)으로 바꾼다(issue #391).
 * 숫자 8자리만 받고 구분자(. - / 공백)는 무시한다. 실제 날짜 판정은 백엔드가 한다(없는 날짜는 400).
 */
export function normalizeBirthDate(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (!/^[\d.\-/\s]+$/.test(trimmed)) return null;
  const digits = trimmed.replace(/\D/g, "");
  if (digits.length !== 8) return null;
  return `${digits.slice(0, 4)}-${digits.slice(4, 6)}-${digits.slice(6, 8)}`;
}

/** 가입 확인에서 받아야 하는 필수 동의 항목. */
export type SignupAgreementKey = "terms" | "privacy";
export type SignupAgreements = Record<SignupAgreementKey, boolean>;

/** 입력 중인 생년월일 상태(아래 checkBirthDateInput). */
export type BirthDateStatus = "empty" | "incomplete" | "not_exist" | "future" | "ok";

/**
 * 입력 중인 생년월일 상태(실시간 검사, 2026-11-19). 서버 · 백엔드 검사(normalizeBirthDate · 실제 날짜)는 그대로 두고,
 * 버튼을 누르기 전에 화면에서 먼저 알려 주는 데만 쓴다. 만 14세 판정은 하지 않는다(제출 뒤 안내 화면, issue #324).
 * - empty: 아무것도 없음 · incomplete: 8자리 미만 · not_exist: 없는 날짜(1900년 이전 포함) · future: 오늘 이후 · ok
 * @param today 기준일(테스트 주입용). 날짜만 비교한다.
 */
export function checkBirthDateInput(value: string, today: Date = new Date()): BirthDateStatus {
  const digits = value.replace(/\D/g, "");
  if (digits.length === 0) return "empty";
  if (digits.length < 8) return "incomplete";
  const year = Number(digits.slice(0, 4));
  const month = Number(digits.slice(4, 6));
  const day = Number(digits.slice(6, 8));
  const date = new Date(year, month - 1, day);
  if (year < 1900 || date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) {
    return "not_exist";
  }
  const todayOnly = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  return date > todayOnly ? "future" : "ok";
}

/** 제출 전 검사(issue #391). 생년월일(실제 날짜까지) → 필수 동의 순서로 첫 오류를 돌려준다. 통과하면 null. */
export function validateSignupCheck(
  birthDate: string,
  agreements: SignupAgreements,
  today: Date = new Date(),
): SignupCheckError | null {
  if (!normalizeBirthDate(birthDate) || checkBirthDateInput(birthDate, today) !== "ok") return "birth_date_invalid";
  if (!agreements.terms || !agreements.privacy) return "agreement_required";
  return null;
}

export interface AgeCheckPathOptions {
  intent: AgeCheckIntent;
  next?: string | null;
  result?: AgeCheckResult;
  notice?: AgeCheckNotice;
  error?: SignupCheckError;
}

/** 확인 화면 주소를 만든다. `next` 는 호출 전에 검증된 내부 경로여야 한다. */
export function buildAgeCheckPath({ intent, next, result, notice, error }: AgeCheckPathOptions): string {
  const query = new URLSearchParams({ intent });
  if (next) query.set("next", next);
  if (result) query.set("result", result);
  if (notice) query.set("notice", notice);
  if (error) query.set("error", error);
  return `${AGE_CHECK_PATH}?${query}`;
}

/** 카카오 시작 경로. Route Handler 로 가는 값이라 next 를 base64url 로 감싼다(issue #200). */
function buildKakaoStartPath(next: string | null | undefined, memberEntry: boolean): string {
  const query = new URLSearchParams();
  if (memberEntry) query.set(AGE_CHECK_ENTRY_PARAM, AGE_CHECK_MEMBER_ENTRY);
  if (next) query.set("next", encodeNextPathParam(next));
  const search = query.toString();
  return search ? `${BFF_ENDPOINTS.authKakaoStart}?${search}` : BFF_ENDPOINTS.authKakaoStart;
}

/**
 * 기존 회원이 생년월일 화면에서 만 14세 미만으로 확인됐을 때 보낼 차단 화면 (2026-12-05 사용자 결정 — 가입 확인과 같은 화면).
 * 둘러보기 확인으로 열어 "다시 선택할게요" 를 누르면, 로그인 상태라 확인을 건너뛰고 `next`(코스 흐름)로 돌아간다.
 * @param next 돌아올 코스 흐름 주소(내부 경로).
 */
export function buildUnder14BlockPath(next: string): string {
  return buildAgeCheckPath({ intent: "browse", next, result: "under14" });
}

/** 확인을 통과한 뒤 갈 곳. 로그인은 카카오, 둘러보기는 원래 가던 곳 또는 온보딩. */
export function buildAgeCheckPassPath(intent: AgeCheckIntent, next: string | null | undefined): string {
  if (intent === "login") return buildKakaoStartPath(next, false);
  return next ?? ROUTES.onboarding;
}

/** "이미 회원이에요" 경로. 확인값 없이 카카오로 보내고 신규 여부는 백엔드가 판단한다. */
export function buildAlreadyMemberPath(next: string | null | undefined): string {
  return buildKakaoStartPath(next, true);
}

/** 페이지 searchParams 를 다시 주소로 만든다(복귀 경로용). */
export function buildPathWithQuery(
  pathname: string,
  params: Record<string, string | string[] | undefined>,
): string {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    for (const item of Array.isArray(value) ? value : [value]) {
      if (item !== undefined) query.append(key, item);
    }
  }
  const search = query.toString();
  return search ? `${pathname}?${search}` : pathname;
}
