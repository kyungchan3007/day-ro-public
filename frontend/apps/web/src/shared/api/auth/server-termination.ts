import "server-only";

import { NextResponse, type NextRequest } from "next/server";
import { clearAuthTokenCookies, clearSignupConsentCookies, clearOAuthStateCookie, clearOAuthNextCookie, clearAgeConfirmedCookie, clearMemberSeenCookie, isSecureRequest } from "./server-auth-cookies";
import { ROUTES } from "@/shared/config/routes";
import { AUTH_ERROR_HEADER, AUTH_EVENT_COOKIE_NAME, MEMBER_TERMINATED_CODE } from "./auth-cookies";

/** 해지 확정 응답. 기기 식별 쿠키는 건드리지 않는다. */
export function terminatedResponse(request: NextRequest, redirect = false) {
  const response = redirect
    ? new NextResponse(null, { status: 303, headers: { Location: ROUTES.terminated } })
    : NextResponse.json(
        { success: false, message: "이용계약이 해지되었어요", data: { code: MEMBER_TERMINATED_CODE } },
        { status: 403, headers: { [AUTH_ERROR_HEADER]: MEMBER_TERMINATED_CODE } },
      );
  response.headers.set("Cache-Control", "no-store");
  clearAuthTokenCookies(request, response);
  clearSignupConsentCookies(request, response);
  clearOAuthStateCookie(request, response);
  clearOAuthNextCookie(request, response);
  clearAgeConfirmedCookie(request, response);
  clearMemberSeenCookie(request, response);
  // 예약된 분석 작업이 해지 화면에서 소비 기록을 다시 만들지 않게 로그인 신호도 지운다.
  response.cookies.set(AUTH_EVENT_COOKIE_NAME, "", {
    path: "/", maxAge: 0, sameSite: "lax", secure: isSecureRequest(request), httpOnly: false,
  });
  return response;
}
