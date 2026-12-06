import { updateTerminationNoticeFromBackend } from "@/shared/api/auth/server-termination-notice";
import { terminatedResponse } from "@/shared/api/auth/server-termination";
import { NextRequest, NextResponse } from "next/server";
import { sanitizeLoginNextPath } from "@/features/auth/routing";
import {
  clearAuthTokenCookies,
  readRefreshTokenCookie,
  refreshBackendAuth,
  setAuthTokenCookies,
  setStorageResetMarker,
} from "@/shared/api/auth/server-auth";
import { isBackendError, isBackendAuthRejection } from "@/shared/api/backend/backend-error";
import { buildLoginRedirectPath } from "@/shared/lib/login-redirect";
import { decodeNextPathParam } from "@/shared/lib/next-path-param";
import { ROUTES } from "@/shared/config/routes";

/**
 * 보호 화면 진입 시 세션 복구(issue #146, 이전 `proxy.ts` 역할).
 *
 * access token 쿠키가 사라지고 refresh token 만 남은 사용자를 보호 화면(Server Component)이 이 경로로 보낸다.
 * Server Component 는 쿠키를 쓸 수 없어 refresh 결과를 이 Route Handler 가 쿠키로 심고 원래 화면으로 돌려보낸다.
 * - 성공: 새 토큰 쿠키 + `next` 로 리다이렉트
 * - refresh token 거절: 쿠키 정리 + 로그인으로 리다이렉트
 * - 백엔드 장애: 쿠키 유지 + 로그인으로 리다이렉트(`next`로 되돌리면 같은 복구를 반복하므로 보내지 않는다)
 * @param request `?next=<base64url 내부 경로>`(이전 평문도 허용). 외부·`/api`·`/login` 경로는 `/`로 바꾼다.
 */
export async function GET(request: NextRequest) {
  // 운영(Workers)에서 쿼리의 & 가 잘리지 않도록 base64url 로 받은 값을 되돌린 뒤 검증한다(issue #200).
  const nextPath =
    sanitizeLoginNextPath(decodeNextPathParam(request.nextUrl.searchParams.get("next"))) ?? ROUTES.home;
  const loginUrl = new URL(buildLoginRedirectPath(nextPath), request.url);
  const refreshToken = readRefreshTokenCookie(request);

  if (!refreshToken) {
    return NextResponse.redirect(loginUrl);
  }

  try {
    const auth = await refreshBackendAuth(refreshToken);
    const response = NextResponse.redirect(new URL(nextPath, request.url));

    setAuthTokenCookies(request, response, {
      accessToken: auth.data.accessToken,
      refreshToken: auth.data.refreshToken,
    });
    await updateTerminationNoticeFromBackend(response, auth.data.accessToken);

    return response;
  } catch (error) {
    if (isBackendError(error, "MEMBER_TERMINATED")) return terminatedResponse(request, true);
    // 이미 탈퇴한 회원: 로그인으로 보내되 브라우저 저장값 정리 표시를 남긴다(issue #391 PR4b).
    if (isBackendError(error, "MEMBER_WITHDRAWN")) {
      const response = NextResponse.redirect(loginUrl);
      clearAuthTokenCookies(request, response);
      setStorageResetMarker(request, response);
      return response;
    }
    // refresh token 이 거절됐을 때만 세션을 정리한다. 백엔드 장애면 쿠키를 유지한다(issue #139 S8).
    if (isBackendAuthRejection(error)) {
      const response = NextResponse.redirect(loginUrl);
      clearAuthTokenCookies(request, response);
      return response;
    }
    console.error("[BFF] 세션 복구 실패(세션 유지)", error);
    return NextResponse.redirect(loginUrl);
  }
}
