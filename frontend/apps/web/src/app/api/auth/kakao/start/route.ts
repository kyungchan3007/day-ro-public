import { NextRequest, NextResponse } from "next/server";
import {
  AGE_CHECK_ENTRY_PARAM,
  AGE_CHECK_MEMBER_ENTRY,
  buildAgeCheckPath,
  buildUnder14NoticePath,
  needsAgeCheck,
  readAgeCheckSignals,
  buildKakaoAuthorizeUrl,
  createOAuthState,
  sanitizeLoginNextPath,
} from "@/features/auth/routing";
import {
  buildKakaoCallbackUrl,
  clearOAuthNextCookie,
  getKakaoRestApiKey,
  redirectToInternalPath,
  setOAuthNextCookie,
  setUnder14Cookie,
  setOAuthStateCookie,
} from "@/shared/api/auth/server-auth";
import { decodeNextPathParam } from "@/shared/lib/next-path-param";
import { ROUTES } from "@/shared/config/routes";

export async function GET(request: NextRequest) {
  // 운영(Workers)에서 쿼리의 & 가 잘리지 않도록 폼은 base64url 로 보내고 여기서 되돌린다(issue #200).
  const next = sanitizeLoginNextPath(decodeNextPathParam(request.nextUrl.searchParams.get("next")));

  const signals = readAgeCheckSignals(request.cookies);
  // 만 14세 미만 표시가 있으면 카카오 대신 "로그인 없이 이용" 안내로 보낸다. "이미 회원이에요"도 같다(issue #515 D-05).
  if (signals.hasUnder14) {
    // 예전 1년짜리 표시는 세션 쿠키로 다시 쓴다(issue #530 D-01).
    const response = redirectToInternalPath(buildUnder14NoticePath(next), 307);
    setUnder14Cookie(request, response);
    return response;
  }

  // 확인 전이면 카카오로 보내지 않는다. "이미 회원이에요"는 통과시키고 신규 여부는 백엔드가 막는다(issue #324).
  const isMemberEntry = request.nextUrl.searchParams.get(AGE_CHECK_ENTRY_PARAM) === AGE_CHECK_MEMBER_ENTRY;
  if (!isMemberEntry && needsAgeCheck(signals)) {
    return redirectToInternalPath(buildAgeCheckPath({ intent: "login", next }), 307);
  }

  const clientId = getKakaoRestApiKey();

  if (!clientId) {
    const failureUrl = new URL(`${ROUTES.login}?error=oauth_config_missing`, request.url);
    return NextResponse.redirect(failureUrl);
  }

  const state = createOAuthState();
  const redirectUri = buildKakaoCallbackUrl(request);
  const authorizeUrl = buildKakaoAuthorizeUrl({
    clientId,
    redirectUri,
    state,
  });

  const response = NextResponse.redirect(authorizeUrl);
  setOAuthStateCookie(request, response, state);
  // 로그인 후 돌아갈 화면: 검증된 내부 경로만 보관하고, 없으면 이전 시도의 값을 지운다.
  if (next) {
    setOAuthNextCookie(request, response, next);
  } else {
    clearOAuthNextCookie(request, response);
  }
  return response;
}
