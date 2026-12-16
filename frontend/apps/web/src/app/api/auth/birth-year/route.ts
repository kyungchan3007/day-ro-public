import { NextRequest, NextResponse } from "next/server";

import { bffErrorResponse, bffFailure, isBackendError } from "@/shared/api/backend/backend-error";
import { BFF_MESSAGES } from "@/shared/api/bff-messages";
import { birthYearRequestSchema } from "@/shared/api/openapi/dayro.openapi";
import {
  clearAuthTokenCookies,
  logoutWithBackendAccessToken,
  readAccessTokenCookie,
  registerBackendBirthYear,
  setUnder14Cookie,
} from "@/shared/api/auth/server-auth";
import { terminatedResponse } from "@/shared/api/auth/server-termination";

/**
 * 기존 회원 생년월일 등록 (백엔드 #458). 코스 생성 직전 생년월일 화면이 JSON 으로 부른다.
 * - 등록 성공 · 이미 등록됨(409) · 서버 기능 꺼짐(404)은 모두 "진행해도 됨"이라 200 으로 돌려준다.
 * - 400 입력 오류 · 403 만 14세 미만 · 401 로그인 필요는 상태코드로 구분한다.
 * - 만 14세 미만(403)이면 로그아웃하고 미만 표시를 남긴다 → 화면은 안내로 옮겨 비회원으로 계속한다(issue #515 D-08 · Q-02).
 * 생년월일은 백엔드로만 넘기고 응답 · 로그 · 쿠키에 남기지 않는다.
 */
export async function POST(request: NextRequest) {
  const accessToken = readAccessTokenCookie(request);
  if (!accessToken) {
    return bffFailure(BFF_MESSAGES.auth.loginRequired, 401);
  }

  const body: unknown = await request.json().catch(() => null);
  const parsed = birthYearRequestSchema.safeParse(body);
  if (!parsed.success) {
    return bffFailure(BFF_MESSAGES.auth.invalidBirthDate, 400);
  }

  try {
    const result = await registerBackendBirthYear(accessToken, parsed.data.birthDate);
    return NextResponse.json(result);
  } catch (error) {
    if (isBackendError(error, "BIRTH_YEAR_ALREADY_REGISTERED") || isBackendError(error, "BIRTH_YEAR_NOT_ENABLED")) {
      return NextResponse.json({ success: true, message: BFF_MESSAGES.auth.birthYearDone, data: null });
    }
    if (isBackendError(error, "MEMBER_TERMINATED")) {
      return terminatedResponse(request);
    }
    if (isBackendError(error, "AGE_UNDER_14")) {
      // 백엔드 로그아웃은 실패해도 브라우저 세션은 정리한다(로그아웃 BFF 와 같은 원칙).
      await logoutWithBackendAccessToken(accessToken).catch(() => undefined);
      const response = bffErrorResponse(error, BFF_MESSAGES.auth.birthYearFailed);
      clearAuthTokenCookies(request, response);
      setUnder14Cookie(request, response);
      return response;
    }
    return bffErrorResponse(error, BFF_MESSAGES.auth.birthYearFailed);
  }
}
