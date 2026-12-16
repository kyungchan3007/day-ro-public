import "server-only";

import type { NextRequest, NextResponse } from "next/server";
import { fetchBackendCurrentUser } from "./server-auth-client";
import { setAuthTokenCookies, setTerminationNoticeCookie } from "./server-auth-cookies";
import { isBackendError } from "../backend/backend-error";

/** 로그인/재발급 성공 뒤 표시 정보만 보완한다. 일반 조회 오류는 세션과 기존 표시 쿠키를 유지한다. */
async function updateTerminationNoticeFromBackend(response: NextResponse, accessToken: string) {
  try {
    const user = await fetchBackendCurrentUser(accessToken);
    setTerminationNoticeCookie(response, user);
  } catch (error) {
    // 이미 해지 · 탈퇴가 확정되었으면 호출부의 계정 상태 처리로 전파한다. 오류 원문/프로필은 기록하지 않는다.
    // 탈퇴는 refresh · restore 가 정리 표시와 함께 로그아웃시킨다(issue #391 PR4b).
    if (isBackendError(error, "MEMBER_TERMINATED") || isBackendError(error, "MEMBER_WITHDRAWN")) throw error;
  }
}

/**
 * 백엔드가 새로 준 토큰을 쿠키에 싣고 해지 안내 표시를 갱신한다 — 로그인 콜백 · refresh · restore 공통.
 * @throws 해지 · 탈퇴가 확정된 계정이면 백엔드 오류를 그대로 던진다(호출부가 계정 상태로 처리).
 */
export async function applyBackendAuthTokens(
  request: NextRequest,
  response: NextResponse,
  tokens: { accessToken: string; refreshToken: string },
) {
  setAuthTokenCookies(request, response, tokens);
  await updateTerminationNoticeFromBackend(response, tokens.accessToken);
}
