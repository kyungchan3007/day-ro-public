import { terminatedResponse } from "@/shared/api/auth/server-termination";
import { NextRequest, NextResponse } from "next/server";
import { hasMemberSeenCookie, setMemberSeenCookie } from "@/shared/api/auth/server-auth";
import { resolveAuthSessionFromRequest } from "@/shared/api/auth/server-auth-session";
import { withResponseCookies } from "@/shared/api/backend/server-response-cookies";
import { STORAGE_RESET_HEADER } from "@/shared/api/auth/auth-cookies";

/**
 * 현재 세션 사용자 조회 BFF.
 *
 * 홈 우측 메뉴처럼 비보호 라우트에서도 로그인 상태를 알아야 하므로,
 * 이 엔드포인트가 access token 검증과 필요 시 refresh 재발급까지 담당한다.
 */
export async function GET(request: NextRequest) {
  const response = new NextResponse();
  const session = await resolveAuthSessionFromRequest(request, response);
  if (session.terminated) return terminatedResponse(request);
  const { withdrawn, ...publicSession } = session;
  const jsonResponse = withResponseCookies(response, NextResponse.json(publicSession));
  // 탈퇴 계정: 쿠키는 위에서 옮겼고, 브라우저가 바로 저장값을 정리하도록 헤더도 옮긴다(issue #391 PR4b).
  if (withdrawn) jsonResponse.headers.set(STORAGE_RESET_HEADER, "1");

  // 인증이 확인된 회원만 표시한다. 확인 화면을 건너뛸지 판단하는 값이다(issue #324).
  if (session.authenticated && !hasMemberSeenCookie(request)) {
    setMemberSeenCookie(request, jsonResponse);
  }

  return jsonResponse;
}
