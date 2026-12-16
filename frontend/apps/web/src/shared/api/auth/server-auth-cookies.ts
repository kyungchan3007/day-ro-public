import "server-only";

import { NextResponse, type NextRequest } from "next/server";
import {
  ACCESS_TOKEN_COOKIE_NAME,
  ACCESS_TOKEN_MAX_AGE_SECONDS,
  AGE_CONFIRMED_COOKIE_NAME,
  AGE_VERIFICATION_COOKIE_NAME,
  AGE_VERIFICATION_MAX_AGE_SECONDS,
  MEMBER_SEEN_COOKIE_NAME,
  MEMBER_SEEN_MAX_AGE_SECONDS,
  OAUTH_NEXT_COOKIE_NAME,
  OAUTH_STATE_COOKIE_NAME,
  OAUTH_STATE_MAX_AGE_SECONDS,
  REFRESH_TOKEN_COOKIE_NAME,
  REFRESH_TOKEN_MAX_AGE_SECONDS,
  TERMS_AGREED_COOKIE_NAME,
  TERMINATION_NOTICE_COOKIE_NAME,
  TERMINATION_NOTICE_REASON_MAX_LENGTH,
  UNDER14_COOKIE_NAME,
  STORAGE_RESET_COOKIE_NAME,
  STORAGE_RESET_HEADER,
  STORAGE_RESET_SECURE_COOKIE_NAME,
  STORAGE_RESET_MAX_AGE_SECONDS,
} from "./auth-cookies";
import { BFF_ENDPOINTS } from "../endpoints";

/**
 * 인증 쿠키에 Secure 를 붙일지 결정한다(issue #139 S6).
 * - 요청이 HTTPS 이거나 프록시가 `x-forwarded-proto: https`를 알려주면 Secure.
 * - 운영 빌드는 TLS 를 앞단(CDN·LB)에서 끝내 앱이 http 로 받더라도 항상 Secure.
 * - 예외는 요청 값(Host 등)이 아니라 서버 설정으로만 연다: 로컬 운영 빌드·e2e start 모드는
 *   `AUTH_COOKIE_ALLOW_INSECURE=1`을 명시해야 http 쿠키를 허용한다.
 * - 비회원 기기 ID 쿠키도 같은 판정을 쓴다(issue #274).
 */
export function isSecureRequest(request: NextRequest) {
  if (request.nextUrl.protocol === "https:") {
    return true;
  }

  const forwardedProto = request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim();
  if (forwardedProto === "https") {
    return true;
  }

  return (
    process.env.NODE_ENV === "production" &&
    process.env.AUTH_COOKIE_ALLOW_INSECURE !== "1"
  );
}

/**
 * 카카오 redirect_uri 기준 공개 origin. `APP_ORIGIN`이 http(s) 절대 URL 일 때만 쓴다.
 * 형식이 틀리면(스킴 누락 등) 무시하고 요청 origin 으로 대체해 로그인 시작이 500 으로 깨지지 않게 한다.
 */
export function getConfiguredAppOrigin(): string | null {
  const configured = process.env.APP_ORIGIN;
  if (!configured) {
    return null;
  }
  try {
    const url = new URL(configured);
    return url.protocol === "https:" || url.protocol === "http:" ? url.origin : null;
  } catch {
    return null;
  }
}

/**
 * 서버에서 발급하는 인증 쿠키의 공통 옵션을 만든다.
 * @param request 현재 요청. 프로토콜·프록시 헤더·실행 환경을 보고 secure 옵션을 계산한다.
 */
function getCookieBaseOptions(request: NextRequest) {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: isSecureRequest(request),
    path: "/",
  };
}

/**
 * 공통 옵션 + maxAge 로 인증 쿠키 하나를 기록한다(issue #229).
 * @param request 현재 요청(secure 계산용).
 * @param response 쿠키를 기록할 응답.
 */
function setAuthCookie(
  request: NextRequest,
  response: NextResponse,
  name: string,
  value: string,
  maxAge: number,
) {
  response.cookies.set(name, value, {
    ...getCookieBaseOptions(request),
    maxAge,
  });
}

/**
 * 같은 옵션의 빈 값 · maxAge 0 쿠키로 덮어 브라우저에서 지운다(issue #229).
 * @param request 현재 요청(secure 계산용).
 * @param response 만료 쿠키를 기록할 응답.
 */
function expireCookie(request: NextRequest, response: NextResponse, name: string) {
  setAuthCookie(request, response, name, "", 0);
}

/**
 * 카카오 로그인 완료 후 브라우저가 다시 돌아올 프런트 콜백 URL을 만든다.
 * 운영에서는 공개 origin 환경변수 `APP_ORIGIN`(예: `https://example.invalid`)을 기준으로 만들어,
 * 프록시 뒤에서 Host 헤더가 내부 주소로 바뀌어도 카카오에 등록한 redirect_uri 와 어긋나지 않게 한다(issue #139 S7).
 * 설정이 없으면 현재 요청 origin 을 쓴다(로컬·e2e).
 * @param request 현재 요청.
 */
export function buildKakaoCallbackUrl(request: NextRequest) {
  const origin = getConfiguredAppOrigin() ?? request.nextUrl.origin;
  return new URL(BFF_ENDPOINTS.authKakaoCallback, origin).toString();
}

/**
 * 요청 쿠키에서 access token 값을 읽는다.
 * @param request 현재 요청.
 */
export function readAccessTokenCookie(request: NextRequest) {
  return request.cookies.get(ACCESS_TOKEN_COOKIE_NAME)?.value ?? null;
}

/**
 * 요청 쿠키에서 refresh token 값을 읽는다.
 * @param request 현재 요청.
 */
export function readRefreshTokenCookie(request: NextRequest) {
  return request.cookies.get(REFRESH_TOKEN_COOKIE_NAME)?.value ?? null;
}

/**
 * OAuth state 값을 httpOnly 쿠키로 저장한다.
 * @param request 현재 요청.
 * @param response 브라우저로 돌려줄 응답. 이 응답에 쿠키를 기록한다.
 * @param state 카카오 로그인 요청-응답 검증용 난수 문자열.
 */
export function setOAuthStateCookie(
  request: NextRequest,
  response: NextResponse,
  state: string,
) {
  setAuthCookie(request, response, OAUTH_STATE_COOKIE_NAME, state, OAUTH_STATE_MAX_AGE_SECONDS);
}

/**
 * 카카오 로그인 검증이 끝난 뒤 OAuth state 쿠키를 제거한다.
 * @param request 현재 요청.
 * @param response 브라우저로 돌려줄 응답. 이 응답에 만료 쿠키를 기록한다.
 */
export function clearOAuthStateCookie(
  request: NextRequest,
  response: NextResponse,
) {
  expireCookie(request, response, OAUTH_STATE_COOKIE_NAME);
}

/**
 * 로그인 후 돌아갈 내부 경로를 OAuth 왕복 동안 httpOnly 쿠키로 보관한다(issue #131).
 * 호출 전에 `sanitizeLoginNextPath` 로 검증한 값만 넘긴다.
 * @param request 현재 요청.
 * @param response 카카오 authorize 로 보내는 응답.
 * @param next 검증된 내부 경로.
 */
export function setOAuthNextCookie(
  request: NextRequest,
  response: NextResponse,
  next: string,
) {
  setAuthCookie(request, response, OAUTH_NEXT_COOKIE_NAME, next, OAUTH_STATE_MAX_AGE_SECONDS);
}

/**
 * 콜백에서 보관해 둔 next 원본 값을 읽는다. 사용 전 반드시 다시 검증한다.
 * @param request 콜백 요청.
 * @returns 쿠키 원본 값 또는 null.
 */
export function readOAuthNextCookie(request: NextRequest) {
  return request.cookies.get(OAUTH_NEXT_COOKIE_NAME)?.value ?? null;
}

/**
 * next 쿠키를 제거한다. 콜백 성공·실패 모두에서 호출한다.
 * @param request 현재 요청.
 * @param response 브라우저로 돌려줄 응답.
 */
export function clearOAuthNextCookie(request: NextRequest, response: NextResponse) {
  expireCookie(request, response, OAUTH_NEXT_COOKIE_NAME);
}

/**
 * 앱 세션용 access/refresh token 쿠키를 함께 저장한다.
 * @param request 현재 요청.
 * @param response 브라우저로 돌려줄 응답.
 * @param tokens 백엔드 로그인/재발급 응답에서 받은 토큰 묶음.
 */
export function setAuthTokenCookies(
  request: NextRequest,
  response: NextResponse,
  tokens: { accessToken: string; refreshToken: string },
) {
  setAuthCookie(request, response, ACCESS_TOKEN_COOKIE_NAME, tokens.accessToken, ACCESS_TOKEN_MAX_AGE_SECONDS);
  setAuthCookie(request, response, REFRESH_TOKEN_COOKIE_NAME, tokens.refreshToken, REFRESH_TOKEN_MAX_AGE_SECONDS);
}

/**
 * 앱 세션을 종료할 때 access/refresh token 쿠키를 모두 제거한다.
 * @param request 현재 요청.
 * @param response 브라우저로 돌려줄 응답.
 */
export function clearAuthTokenCookies(
  request: NextRequest,
  response: NextResponse,
) {
  expireCookie(request, response, ACCESS_TOKEN_COOKIE_NAME);
  expireCookie(request, response, REFRESH_TOKEN_COOKIE_NAME);
  clearTerminationNoticeCookie(response);
}

/**
 * 만 14세 이상 체크값을 기록한다(issue #324).
 * @param request 현재 요청(secure 계산용).
 * @param response 쿠키를 기록할 응답.
 * @param maxAge 수명(초). 로그인은 카카오 왕복 동안, 둘러보기는 다시 묻지 않는 기간.
 */
export function setAgeConfirmedCookie(request: NextRequest, response: NextResponse, maxAge: number) {
  setAuthCookie(request, response, AGE_CONFIRMED_COOKIE_NAME, "1", maxAge);
}

/** 만 14세 이상 체크값을 지운다. */
export function clearAgeConfirmedCookie(request: NextRequest, response: NextResponse) {
  expireCookie(request, response, AGE_CONFIRMED_COOKIE_NAME);
}

/** 요청에 만 14세 이상 체크값이 있는지 읽는다. */
export function hasAgeConfirmedCookie(request: NextRequest) {
  return request.cookies.get(AGE_CONFIRMED_COOKIE_NAME)?.value === "1";
}

/**
 * 만 14세 미만 표시를 남긴다(issue #515 D-04). 값은 "1" 뿐이고 생년월일 · 나이는 담지 않는다.
 * 수명 없는 세션 쿠키 — 브라우저를 닫으면 사라진다(issue #530 D-01).
 */
export function setUnder14Cookie(request: NextRequest, response: NextResponse) {
  response.cookies.set(UNDER14_COOKIE_NAME, "1", getCookieBaseOptions(request));
}

/** 만 14세 미만 표시를 지운다. 로그인 성공 · 생년월일 확인 통과 · 로그아웃 때 부른다(issue #530 D-02). */
export function clearUnder14Cookie(request: NextRequest, response: NextResponse) {
  expireCookie(request, response, UNDER14_COOKIE_NAME);
}

/** 가입 확인에서 받은 값: 만 14세 확인 토큰과 동의한 약관 · 처리방침 버전(issue #391). */
export interface SignupConsent {
  ageVerificationToken: string;
  termsVersion: string;
  privacyVersion: string;
}

/**
 * 가입 확인 값을 카카오 왕복 동안 보관한다. 생년월일은 받지 않는다(월 · 일은 처리방침 "확인 즉시 파기", 출생연도는 백엔드만 보관).
 * @param maxAge 백엔드 확인값 유효 시간(초). 상한은 10분.
 */
export function setSignupConsentCookies(
  request: NextRequest,
  response: NextResponse,
  consent: SignupConsent,
  maxAge: number,
) {
  const seconds = Math.max(1, Math.min(Math.floor(maxAge), AGE_VERIFICATION_MAX_AGE_SECONDS));
  setAuthCookie(request, response, AGE_VERIFICATION_COOKIE_NAME, consent.ageVerificationToken, seconds);
  setAuthCookie(request, response, TERMS_AGREED_COOKIE_NAME, `${consent.termsVersion}|${consent.privacyVersion}`, seconds);
}

/** 보관한 가입 확인 값을 읽는다. 하나라도 없거나 형식이 다르면 null. */
export function readSignupConsentCookies(request: NextRequest): SignupConsent | null {
  const ageVerificationToken = request.cookies.get(AGE_VERIFICATION_COOKIE_NAME)?.value;
  const agreed = request.cookies.get(TERMS_AGREED_COOKIE_NAME)?.value;
  if (!ageVerificationToken || !agreed) return null;
  const [termsVersion, privacyVersion, ...rest] = agreed.split("|");
  if (!termsVersion || !privacyVersion || rest.length > 0) return null;
  return { ageVerificationToken, termsVersion, privacyVersion };
}

/** 가입 확인 값을 지운다. 로그인 요청에 한 번 쓰면 성공 · 실패와 관계없이 지운다. */
export function clearSignupConsentCookies(request: NextRequest, response: NextResponse) {
  expireCookie(request, response, AGE_VERIFICATION_COOKIE_NAME);
  expireCookie(request, response, TERMS_AGREED_COOKIE_NAME);
}

/** "이 브라우저에서 로그인한 적 있음" 표시를 기록한다. 인증이 확인된 경우에만 호출한다. */
export function setMemberSeenCookie(request: NextRequest, response: NextResponse) {
  setAuthCookie(request, response, MEMBER_SEEN_COOKIE_NAME, "1", MEMBER_SEEN_MAX_AGE_SECONDS);
}

/** "이 브라우저에서 로그인한 적 있음" 표시를 지운다. */
export function clearMemberSeenCookie(request: NextRequest, response: NextResponse) {
  expireCookie(request, response, MEMBER_SEEN_COOKIE_NAME);
}

/** 요청에 "로그인한 적 있음" 표시가 있는지 읽는다. */
export function hasMemberSeenCookie(request: NextRequest) {
  return request.cookies.get(MEMBER_SEEN_COOKIE_NAME)?.value === "1";
}

/**
 * 내부 경로로 보내는 상대 Location 응답을 만든다.
 * 프록시 뒤에서 요청 origin 이 내부 주소여도 브라우저가 보고 있는 도메인을 유지한다(issue #324).
 * @param path 검증된 내부 경로.
 * @param status 307(GET 유지) 또는 303(POST 후 GET).
 */
export function redirectToInternalPath(path: string, status: 303 | 307) {
  return new NextResponse(null, { status, headers: { location: path } });
}

/** 표시 쿠키는 HTTPS에서만 전달하며 인증 쿠키와 별개로 JS에서 읽는다. */
export function clearTerminationNoticeCookie(response: NextResponse) {
  response.cookies.set(TERMINATION_NOTICE_COOKIE_NAME, "", {
    httpOnly: false, secure: true, sameSite: "lax", path: "/", maxAge: 0,
  });
}

/** 이미 조회한 회원의 예정 정보만 whitelist로 담는다. 쿠키 직렬화기가 URL 인코딩한다. */
export function setTerminationNoticeCookie(response: NextResponse, user: {
  terminationScheduledAt?: string | null;
  terminationReason?: string | null;
}) {
  const scheduledAt = user.terminationScheduledAt;
  if (!scheduledAt || !Number.isFinite(Date.parse(scheduledAt))) {
    clearTerminationNoticeCookie(response);
    return;
  }
  response.cookies.set(TERMINATION_NOTICE_COOKIE_NAME, JSON.stringify({
    scheduledAt,
    reason: Array.from(user.terminationReason ?? "").slice(0, TERMINATION_NOTICE_REASON_MAX_LENGTH).join(""),
  }), { httpOnly: false, secure: true, sameSite: "lax", path: "/", maxAge: REFRESH_TOKEN_MAX_AGE_SECONDS });
}

/**
 * 브라우저 데이로 저장값 정리를 요청한다(issue #391 PR4b). 탈퇴 계정 · 앱 내 탈퇴 성공에서만 부른다.
 * 표시 쿠키는 스크립트가 읽고 지울 수 있어야 해서 httpOnly 가 아니다. 값은 "1" 뿐이라 정보가 없다.
 * 헤더는 이 응답을 직접 받는 bff-client 가 바로 알아채게 하는 용도다(리다이렉트에는 의미 없음).
 */
export function setStorageResetMarker(request: NextRequest, response: NextResponse) {
  const secure = isSecureRequest(request);
  response.cookies.set(secure ? STORAGE_RESET_SECURE_COOKIE_NAME : STORAGE_RESET_COOKIE_NAME, "1", {
    httpOnly: false,
    secure,
    sameSite: "lax",
    path: "/",
    maxAge: STORAGE_RESET_MAX_AGE_SECONDS,
  });
  response.headers.set(STORAGE_RESET_HEADER, "1");
}
