import { BFF_ENDPOINTS } from "@/shared/api/endpoints";
import {
  ACCESS_TOKEN_COOKIE_NAME,
  AGE_CONFIRMED_COOKIE_NAME,
  MEMBER_SEEN_COOKIE_NAME,
  REFRESH_TOKEN_COOKIE_NAME,
  UNDER14_COOKIE_NAME,
} from "@/shared/api/auth/auth-cookies";
import { withGuestBrowseParam } from "@/shared/lib/guest-visit-marker";
import { buildLoginRedirectPath } from "@/shared/lib/login-redirect";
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
/** 만 14세 미만 안내(issue #515 D-06). 막는 화면이 아니라 "계속하기" 로 이어 가는 안내다. */
export type AgeCheckResult = "under14";
/** 둘러보기 "네" 다음 생년월일 입력 단계(issue #515 D-01). */
export type AgeCheckStep = "birth_date";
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
  /** 만 14세 미만 표시(issue #515 D-04). 확인 신호로 쳐서 다시 묻지 않고, 로그인 대신 안내를 보여 준다. */
  hasUnder14: boolean;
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
    hasUnder14: cookies.get(UNDER14_COOKIE_NAME)?.value === "1",
  };
}

/** 세션 · 로그인 표시 · 체크값 · 만 14세 미만 표시가 모두 없을 때만 확인 화면을 보여 준다(INV-AGE-01). */
export function needsAgeCheck(signals: AgeCheckSignals): boolean {
  return !(
    signals.hasAccessToken ||
    signals.hasRefreshToken ||
    signals.hasMemberSeen ||
    signals.hasAgeConfirmed ||
    signals.hasUnder14
  );
}

/** 쿼리 값을 확인 단계로 읽는다. 모르는 값은 undefined(첫 질문). */
export function parseAgeCheckStep(value: unknown): AgeCheckStep | undefined {
  return value === "birth_date" ? value : undefined;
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
  step?: AgeCheckStep;
  notice?: AgeCheckNotice;
  error?: SignupCheckError;
}

/** 확인 화면 주소를 만든다. `next` 는 호출 전에 검증된 내부 경로여야 한다. */
export function buildAgeCheckPath({ intent, next, result, step, notice, error }: AgeCheckPathOptions): string {
  const query = new URLSearchParams({ intent });
  if (next) query.set("next", next);
  if (result) query.set("result", result);
  if (step) query.set("step", step);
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
 * 만 14세 미만 안내 화면 주소(issue #515 D-05 · D-06 · D-08). 막는 화면이 아니라 "계속하기" 로 `next` 에 이어 간다.
 * 로그인 시작 · 가입 확인 · 회원 생년월일 시트 · 둘러보기가 함께 쓴다. ‹ 이전 · "다시 확인"은 없다(issue #530 D-03 · D-04).
 * @param next 계속할 내부 경로(검증된 값). 없으면 홈.
 */
export function buildUnder14NoticePath(next: string | null | undefined): string {
  return buildAgeCheckPath({ intent: "login", next, result: "under14" });
}

/**
 * 확인 화면에서 미만 안내로 보낼 때의 주소. 둘러보기는 "계속하기"가 원래 가던 곳 · 온보딩으로 이어지게 통과 경로를 next 로.
 * 미만 표시가 있는 채로 확인 화면 · 제출에 다시 들어온 경우도 이리로 돌려보낸다(issue #530 D-04).
 */
export function buildUnder14NoticePathFor(intent: AgeCheckIntent, next: string | null | undefined): string {
  return buildUnder14NoticePath(intent === "browse" ? buildAgeCheckPassPath(intent, next) : next);
}

/**
 * 나이 확인 단계별 ‹ 이전 경로(issue #528 D-75, 시안 26). 미만 안내에는 ‹ 이전이 없다(issue #530 D-03).
 * 둘러보기 질문 → 첫 화면, 둘러보기 생년월일 → 질문, 가입 확인 → 로그인 화면.
 */
export function buildAgeCheckBackPath(
  intent: AgeCheckIntent,
  step: AgeCheckStep | undefined,
  next: string | null | undefined,
): string {
  if (intent === "login") return next ? buildLoginRedirectPath(next) : ROUTES.login;
  if (step === "birth_date") return buildAgeCheckPath({ intent: "browse", next });
  return ROUTES.home;
}

/**
 * 만 14세 미만 안내의 "계속하기" 이동 경로(D-06): 다음 화면, 없으면 홈.
 * 비회원으로 계속하므로 둘러보기 시작 표시를 붙인다 — 비회원 `/` 가 로그인 첫 화면 대신 홈을 보여 준다(#515 D-16).
 */
export function buildUnder14ContinuePath(next: string | null | undefined): string {
  return withGuestBrowseParam(next ?? ROUTES.home);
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
