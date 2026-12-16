/**
 * 인증 쿠키 이름·수명 (shared/api).
 * BFF 서버 계층(`server-auth-*`, `server-course`)과 auth feature 가 함께 쓰는 계약이라 shared 에 둔다.
 * auth feature 는 `features/auth/model/oauth.ts`에서 다시 내보낸다.
 */
export const OAUTH_STATE_COOKIE_NAME = "dayro_oauth_state";
/** 로그인 후 돌아갈 내부 경로. OAuth 왕복 동안 서버 httpOnly 쿠키로만 보관한다(issue #131). */
export const OAUTH_NEXT_COOKIE_NAME = "dayro_oauth_next";
export const ACCESS_TOKEN_COOKIE_NAME = "dayro_access_token";
export const REFRESH_TOKEN_COOKIE_NAME = "dayro_refresh_token";

/** 만 14세 이상 체크값. 가입 요청까지 전달하거나 비회원에게 다시 묻지 않는 용도다(issue #324). */
export const AGE_CONFIRMED_COOKIE_NAME = "dayro_age_confirmed";
/**
 * 만 14세 미만 표시(issue #515 D-04). 비회원으로 이용하되 로그인(카카오 시작) 대신 안내를 보여 줄지 판단한다.
 * 생년월일 · 나이 값은 담지 않고 "1" 만 둔다. 세션 쿠키 — 브라우저를 닫거나 로그아웃 · 로그인 성공 때 사라진다(issue #530 D-01 · D-02).
 */
export const UNDER14_COOKIE_NAME = "dayro_under14";
/** 이 브라우저에서 로그인한 적 있음. 확인 화면을 건너뛸지만 판단하며 증빙이 아니다(issue #324). */
export const MEMBER_SEEN_COOKIE_NAME = "dayro_member_seen";
/** 로그인 · 가입 직후 분석 이벤트를 한 번만 보내기 위한 단기 신호(토큰 없음, 스크립트가 읽음). */
export const AUTH_EVENT_COOKIE_NAME = "dayro_auth_event";

/**
 * 생년월일 만 14세 확인값(백엔드 발급 토큰). 생년월일 자체는 어디에도 두지 않고 이 값만 카카오 왕복 동안 보관한다(issue #391).
 * 모바일에서 카카오 로그인이 새 탭으로 돌아와도 이어지도록 sessionStorage 가 아니라 httpOnly 쿠키를 쓴다(issue #169).
 */
export const AGE_VERIFICATION_COOKIE_NAME = "dayro_age_verification";
/** 가입 확인 화면에서 동의한 약관 · 처리방침 버전(`terms|privacy`). 카카오 로그인 요청에 함께 보낸다(issue #391). */
export const TERMS_AGREED_COOKIE_NAME = "dayro_terms_agreed";

export const OAUTH_STATE_MAX_AGE_SECONDS = 60 * 10;
export const ACCESS_TOKEN_MAX_AGE_SECONDS = 60 * 30;
export const REFRESH_TOKEN_MAX_AGE_SECONDS = 60 * 60 * 24 * 14;
export const AGE_CONFIRMED_LOGIN_MAX_AGE_SECONDS = 60 * 10;
export const AGE_CONFIRMED_BROWSE_MAX_AGE_SECONDS = 60 * 60 * 24 * 365;
/** 확인값 쿠키 수명 상한. 백엔드 유효 시간(`expiresInSeconds`)이 더 짧으면 그 값을 쓴다. */
export const AGE_VERIFICATION_MAX_AGE_SECONDS = 60 * 10;
export const MEMBER_SEEN_MAX_AGE_SECONDS = 60 * 60 * 24 * 365;

/** 서비스 내 예정 안내 전용 표시 쿠키. 인증 증명으로 사용하지 않는다. */
export const TERMINATION_NOTICE_COOKIE_NAME = "dayro_termination_notice";
export const TERMINATION_NOTICE_REASON_MAX_LENGTH = 200;

/**
 * 브라우저 데이로 저장값 정리 표시(issue #391 PR4b). 탈퇴 계정(`MEMBER_WITHDRAWN`) · 앱 내 탈퇴 성공 때 서버가 심고,
 * 브라우저가 저장값을 지운 뒤 스스로 없앤다. 일반 만료(INVALID_TOKEN)에서는 심지 않는다(#181).
 */
export const STORAGE_RESET_COOKIE_NAME = "dayro_storage_reset";
/**
 * HTTPS 에서 쓰는 이름. `__Host-` 쿠키는 Secure · Path=/ · Domain 없음일 때만 심어져,
 * 같은 상위 도메인의 다른 서브도메인이 같은 이름을 심어 저장값을 지우게 만드는 것을 막는다.
 * 브라우저는 HTTPS 페이지에서 이 이름만 인정하고, 위 이름은 http 로컬 개발에서만 인정한다.
 */
export const STORAGE_RESET_SECURE_COOKIE_NAME = `__Host-${STORAGE_RESET_COOKIE_NAME}`;
export const STORAGE_RESET_MAX_AGE_SECONDS = 60 * 60 * 24;
/** 표시 쿠키를 심은 JSON 응답에 붙여 브라우저가 다음 확인을 기다리지 않고 바로 정리하게 한다. */
export const STORAGE_RESET_HEADER = "X-Dayro-Storage-Reset";
/** 해지된 계정 응답을 클라이언트가 구분하는 헤더 · 코드(issue #391 PR4a). 백엔드 오류 코드와 같은 값. */
export const AUTH_ERROR_HEADER = "X-Dayro-Auth-Error";
export const MEMBER_TERMINATED_CODE = "MEMBER_TERMINATED";
/** bff-client 가 위 헤더를 보면 window 에 보내는 이벤트. */
export const STORAGE_RESET_EVENT = "dayro:storage-reset";
