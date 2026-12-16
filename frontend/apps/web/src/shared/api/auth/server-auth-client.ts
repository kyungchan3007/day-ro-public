import "server-only";

import {
  ageVerificationResponseSchema,
  authResponseSchema,
  birthYearResponseSchema,
  logoutResponseSchema,
  sessionUserSchema,
  withdrawResponseSchema,
  type KakaoLoginRequest,
} from "../openapi/dayro.openapi";
import { bearerAuthorization, requestBackend } from "../backend/backend-request";
import { BFF_MESSAGES } from "../bff-messages";
import { BACKEND_ENDPOINTS } from "../backend/backend-endpoints";

/**
 * 인증 관련 백엔드 API 호출의 공통 처리기다.
 * @param pathname 백엔드에서 호출할 경로.
 * @param init fetch 옵션.
 * @param fallbackMessage 실패 시 기본 에러 메시지.
 */
function requestBackendAuth(
  pathname: string,
  init: RequestInit,
  fallbackMessage: string,
) {
  return requestBackend(pathname, init, (json) => authResponseSchema.parse(json), fallbackMessage);
}

/** 카카오 OAuth 시작에 필요한 REST API 키를 읽는다. */
export function getKakaoRestApiKey() {
  return process.env.KAKAO_REST_API_KEY ?? "";
}

/** 카카오 로그인에 함께 보내는 가입 확인 값(issue #324 · #391). */
export interface KakaoLoginConsent {
  /** 만 14세 이상 체크 또는 생년월일 확인을 거쳤는지. 기존 회원 재동의 기록용으로 계속 보낸다. */
  age14OrOlderConfirmed: boolean;
  /** 가입 확인 화면에서 받은 값. 신규 가입은 이 값이 있어야 백엔드가 받아 준다. */
  signup?: {
    ageVerificationToken: string;
    termsVersion: string;
    privacyVersion: string;
  } | null;
}

/**
 * 카카오 인가 코드를 백엔드 로그인 API에 전달한다.
 * @param code 카카오가 redirect URI 에 붙여준 일회용 인가 코드.
 * @param consent 만 14세 확인 · 약관 동의 값.
 */
export async function loginWithBackendKakaoCode(code: string, consent: KakaoLoginConsent) {
  const body: KakaoLoginRequest = { code, age14OrOlderConfirmed: consent.age14OrOlderConfirmed };
  if (consent.signup) {
    body.ageVerificationToken = consent.signup.ageVerificationToken;
    body.termsVersion = consent.signup.termsVersion;
    body.privacyVersion = consent.signup.privacyVersion;
  }
  return requestBackendAuth(
    BACKEND_ENDPOINTS.authKakaoToken,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    },
    "oauth_backend_failed",
  );
}

/**
 * 생년월일로 만 14세 이상인지 백엔드에서 확인하고 확인값을 받는다(issue #391).
 * 생년월일은 이 요청 본문으로만 넘기고 프론트 서버에는 남기지 않는다.
 * @param birthDate `YYYY-MM-DD`.
 */
export async function verifyBackendAge(birthDate: string) {
  return requestBackend(
    BACKEND_ENDPOINTS.authAgeVerifications,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ birthDate }),
    },
    (json) => ageVerificationResponseSchema.parse(json),
    "age_verification_failed",
  );
}

/**
 * 저장된 refresh token 으로 새 앱 access token 을 발급받는다.
 * @param refreshToken 브라우저 쿠키에 저장된 앱 refresh token.
 */
export async function refreshBackendAuth(refreshToken: string) {
  return requestBackendAuth(
    BACKEND_ENDPOINTS.authRefresh,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ refreshToken }),
    },
    BFF_MESSAGES.auth.invalidToken,
  );
}

/**
 * 현재 access token 으로 백엔드 현재 사용자 정보를 조회한다.
 * @param accessToken 현재 세션의 앱 access token.
 */
export async function fetchBackendCurrentUser(accessToken: string) {
  return requestBackend(
    BACKEND_ENDPOINTS.authMe,
    {
      method: "GET",
      headers: {
        ...bearerAuthorization(accessToken),
      },
    },
    (json) => {
      if (
        typeof json !== "object" ||
        json === null ||
        !("data" in json)
      ) {
        throw new Error(BFF_MESSAGES.auth.profileFailed);
      }

      return sessionUserSchema.parse(json.data);
    },
    BFF_MESSAGES.auth.profileFailed,
  );
}

/**
 * 현재 access token 을 Authorization 헤더에 실어 백엔드 로그아웃을 요청한다.
 * @param accessToken 현재 세션의 앱 access token.
 */
export async function logoutWithBackendAccessToken(accessToken: string) {
  return requestBackend(
    BACKEND_ENDPOINTS.authLogout,
    {
      method: "DELETE",
      headers: {
        ...bearerAuthorization(accessToken),
      },
    },
    (json) => logoutResponseSchema.parse(json),
    BFF_MESSAGES.auth.logoutFailed,
  );
}

/**
 * 현재 access token 을 Authorization 헤더에 실어 백엔드 회원탈퇴를 요청한다.
 * @param accessToken 현재 세션의 앱 access token.
 */
export async function withdrawWithBackendAccessToken(accessToken: string) {
  return requestBackend(
    BACKEND_ENDPOINTS.authWithdraw,
    {
      method: "DELETE",
      headers: {
        ...bearerAuthorization(accessToken),
      },
    },
    (json) => withdrawResponseSchema.parse(json),
    BFF_MESSAGES.auth.withdrawFailed,
  );
}

/**
 * 기존 회원의 생년월일을 백엔드에 보내 출생연도만 저장한다(백엔드 #458).
 * 생년월일은 이 요청 본문으로만 넘기고 프론트 서버에는 남기지 않는다.
 * @param accessToken 현재 세션의 앱 access token.
 * @param birthDate `YYYY-MM-DD`.
 */
export async function registerBackendBirthYear(accessToken: string, birthDate: string) {
  return requestBackend(
    BACKEND_ENDPOINTS.authBirthYear,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...bearerAuthorization(accessToken),
      },
      body: JSON.stringify({ birthDate }),
    },
    (json) => birthYearResponseSchema.parse(json),
    BFF_MESSAGES.auth.birthYearFailed,
  );
}
