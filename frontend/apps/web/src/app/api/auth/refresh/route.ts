import { updateTerminationNoticeFromBackend } from "@/shared/api/auth/server-termination-notice";
import { terminatedResponse } from "@/shared/api/auth/server-termination";
import { NextRequest, NextResponse } from "next/server";
import {
  clearAuthTokenCookies,
  readRefreshTokenCookie,
  refreshBackendAuth,
  setAuthTokenCookies,
  setStorageResetMarker,
} from "@/shared/api/auth/server-auth";
import {
  bffErrorResponse,
  bffFailure,
  isBackendError,
  isBackendAuthRejection,
} from "@/shared/api/backend/backend-error";
import { BFF_MESSAGES } from "@/shared/api/bff-messages";
import type { BackendErrorCode } from "@/shared/api/error-codes";

/**
 * refresh 실패 시 클라이언트 세션을 정리한 401 응답을 만든다.
 * @param message 응답 본문에 넣을 에러 메시지.
 * @param request 현재 요청. 쿠키 제거 옵션 계산에 사용한다.
 * @param code 백엔드가 준 오류 코드(있으면 `data.code` 로 전달).
 */
function unauthorizedResponse(message: string, request: NextRequest, code?: BackendErrorCode) {
  const response = bffFailure(message, 401, null, code);

  clearAuthTokenCookies(request, response);
  return response;
}

/**
 * 브라우저 쿠키의 refresh token 으로 새 auth 토큰을 발급한다.
 * 새 토큰은 httpOnly 쿠키로만 내려주고 응답 본문에는 싣지 않는다.
 * 본문에 실으면 같은 출처의 스크립트(XSS·서드파티)가 토큰을 읽을 수 있어 httpOnly 가 무력화된다(issue #139 S1).
 * @param request 현재 요청. refresh token 쿠키를 읽는다.
 */
export async function POST(request: NextRequest) {
  const refreshToken = readRefreshTokenCookie(request);

  if (!refreshToken) {
    return unauthorizedResponse(BFF_MESSAGES.auth.refreshTokenMissing, request);
  }

  try {
    const auth = await refreshBackendAuth(refreshToken);
    const response = NextResponse.json({
      success: true,
      message: auth.message,
      data: null,
    });

    setAuthTokenCookies(request, response, {
      accessToken: auth.data.accessToken,
      refreshToken: auth.data.refreshToken,
    });
    await updateTerminationNoticeFromBackend(response, auth.data.accessToken);

    return response;
  } catch (error) {
    if (isBackendError(error, "MEMBER_TERMINATED")) return terminatedResponse(request, false);
    // 이미 탈퇴한 회원: 로그아웃과 함께 브라우저 저장값 정리를 요청한다(issue #391 PR4b). 일반 만료는 아래에서 저장값을 지우지 않는다(#181).
    if (isBackendError(error, "MEMBER_WITHDRAWN")) {
      const response = unauthorizedResponse(BFF_MESSAGES.auth.invalidToken, request, "MEMBER_WITHDRAWN");
      setStorageResetMarker(request, response);
      return response;
    }
    // 토큰이 무효·만료일 때만 세션을 정리한다. 백엔드 장애(5xx·네트워크)에서는 쿠키를 유지해
    // 일시 장애로 모든 사용자가 로그아웃되는 것을 막는다(issue #139 S8).
    if (isBackendAuthRejection(error)) {
      return unauthorizedResponse(BFF_MESSAGES.auth.invalidToken, request, error.code);
    }
    return bffErrorResponse(error, BFF_MESSAGES.auth.refreshFailed);
  }
}
