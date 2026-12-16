/**
 * auth 좁은 공개 진입점 — 앱 라우트 · 라우트 핸들러 전용(역할분담 8단계). UI 는 없다.
 * 만 14세 확인 경로 · 로그인 복귀 주소 정리 · 카카오 인가 주소처럼 서버에서 라우팅을 정하는 규칙만 낸다.
 */
export {
  AGE_CHECK_ENTRY_PARAM,
  AGE_CHECK_MEMBER_ENTRY,
  buildAgeCheckPassPath,
  buildAgeCheckPath,
  buildPathWithQuery,
  buildUnder14NoticePath,
  buildUnder14NoticePathFor,
  needsAgeCheck,
  normalizeBirthDate,
  parseAgeCheckAnswer,
  parseAgeCheckIntent,
  parseAgeCheckNotice,
  parseAgeCheckStep,
  parseSignupCheckError,
  readAgeCheckSignals,
  type AgeCheckNotice,
} from "./model/age-check";
export { BIRTH_DATE_FIELD, readBirthDatePartsFromForm, toBirthDateValue } from "./model/birth-date";
export {
  buildKakaoAuthorizeUrl,
  buildLoginErrorSearchParams,
  createOAuthState,
  OAUTH_STATE_COOKIE_NAME,
  sanitizeLoginNextPath,
} from "./model/oauth";
