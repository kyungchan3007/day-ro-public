import "server-only";

export {
  buildKakaoCallbackUrl,
  clearAgeConfirmedCookie,
  clearAuthTokenCookies,
  clearMemberSeenCookie,
  clearOAuthNextCookie,
  clearOAuthStateCookie,
  clearSignupConsentCookies,
  clearUnder14Cookie,
  hasAgeConfirmedCookie,
  hasMemberSeenCookie,
  readAccessTokenCookie,
  readOAuthNextCookie,
  readRefreshTokenCookie,
  readSignupConsentCookies,
  redirectToInternalPath,
  setAgeConfirmedCookie,
  setAuthTokenCookies,
  setMemberSeenCookie,
  setOAuthNextCookie,
  setOAuthStateCookie,
  setSignupConsentCookies,
  setStorageResetMarker,
  setUnder14Cookie,
} from "./server-auth-cookies";

export {
  getKakaoRestApiKey,
  loginWithBackendKakaoCode,
  logoutWithBackendAccessToken,
  refreshBackendAuth,
  registerBackendBirthYear,
  verifyBackendAge,
  withdrawWithBackendAccessToken,
} from "./server-auth-client";
