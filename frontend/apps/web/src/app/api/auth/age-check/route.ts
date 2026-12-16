import { NextRequest, type NextResponse } from "next/server";
import {
  buildAgeCheckPassPath,
  buildAgeCheckPath,
  buildUnder14NoticePath,
  normalizeBirthDate,
  parseAgeCheckAnswer,
  parseAgeCheckIntent,
  parseAgeCheckNotice,
  BIRTH_DATE_FIELD,
  readBirthDatePartsFromForm,
  toBirthDateValue,
  type AgeCheckNotice,
  sanitizeLoginNextPath,
  buildUnder14NoticePathFor,
  readAgeCheckSignals,
} from "@/features/auth/routing";
import {
  AGE_CONFIRMED_BROWSE_MAX_AGE_SECONDS,
  AGE_CONFIRMED_LOGIN_MAX_AGE_SECONDS,
} from "@/shared/api/auth/auth-cookies";
import { BackendApiError, isBackendError } from "@/shared/api/backend/backend-error";
import {
  clearAgeConfirmedCookie,
  clearSignupConsentCookies,
  clearUnder14Cookie,
  redirectToInternalPath,
  setAgeConfirmedCookie,
  setSignupConsentCookies,
  setUnder14Cookie,
  verifyBackendAge,
} from "@/shared/api/auth/server-auth";
import { LEGAL_VERSIONS } from "@/shared/static/legal";
import { decodeNextPathParam } from "@/shared/lib/next-path-param";

/**
 * 만 14세 확인 제출 (issue #324 · #391 · #515). JS 없이도 동작하도록 폼 POST 를 받아 이동시킨다.
 * - 둘러보기: "네" → 생년월일 단계(D-01) → 백엔드 확인만(D-02), "아니요" → 미만 표시 + 안내 → 다음 화면(D-03).
 * - 로그인(가입 확인): 생년월일 + 약관 · 처리방침 동의. 만 14세 미만이면 미만 표시 + 안내(D-07).
 * - 미만 표시는 사용자가 지울 수 없다(안내의 ‹ 이전 · "다시 확인" 없음, issue #530). 브라우저를 닫거나 로그아웃하면 사라진다.
 * 생년월일은 백엔드 확인에만 쓰고 URL · 쿠키 · 로그에 남기지 않는다.
 */
export async function POST(request: NextRequest) {
  const form = await request.formData().catch(() => null);
  const intent = parseAgeCheckIntent(form?.get("intent"));
  const rawNext = form?.get("next");
  const next = sanitizeLoginNextPath(decodeNextPathParam(typeof rawNext === "string" ? rawNext : null));
  // 가입 거절로 온 경우 안내를 유지해야 남은 토큰이 있어도 폼을 건너뛰지 않는다.
  const notice = parseAgeCheckNotice(form?.get("notice"));

  // 미만 표시가 있으면 어떤 제출도 받지 않고 안내로 돌려보낸다 — 생년월일을 다시 넣어 표시를 지우는 길을 막는다(issue #530 D-04).
  // 예전 1년짜리 표시는 여기서 세션 쿠키로 다시 쓴다(D-01).
  if (readAgeCheckSignals(request.cookies).hasUnder14) {
    return markUnder14(request, redirectToInternalPath(buildUnder14NoticePathFor(intent, next), 303));
  }

  // 생년월일 칸(연 · 월 · 일, 배포 직후 예전 화면은 한 칸)이 있으면 생년월일 확인이다.
  if (form && (form.has(BIRTH_DATE_FIELD.year) || form.has("birthDate"))) {
    if (intent === "login") return submitSignupCheck(request, form, next, notice);
    return submitBrowseBirthDate(request, form, next);
  }

  const answer = parseAgeCheckAnswer(form?.get("answer"));

  if (answer === "14_or_older") {
    // 둘러보기 "네"는 바로 통과시키지 않고 같은 화면의 생년월일 단계로(D-01).
    if (intent === "browse") {
      return redirectToInternalPath(buildAgeCheckPath({ intent, next, step: "birth_date" }), 303);
    }
    const response = redirectToInternalPath(buildAgeCheckPassPath(intent, next), 303);
    setAgeConfirmedCookie(request, response, AGE_CONFIRMED_LOGIN_MAX_AGE_SECONDS);
    return response;
  }

  if (answer === "under_14") {
    // 막지 않는다: 미만 표시를 남기고 안내(주류 · 성인 장소 제외)를 거쳐 계속한다(D-03 · D-05).
    return markUnder14(request, redirectToInternalPath(buildUnder14NoticePathFor(intent, next), 303));
  }

  return redirectToInternalPath(buildAgeCheckPath({ intent, next, notice }), 303);
}

/** 만 14세 미만 표시를 남기고 이전 체크값은 지운다(D-04). */
function markUnder14(request: NextRequest, response: NextResponse) {
  setUnder14Cookie(request, response);
  clearAgeConfirmedCookie(request, response);
  return response;
}

/**
 * 둘러보기 생년월일 확인(issue #515 D-02). 백엔드로 확인만 하고 확인 토큰은 버린다(저장 · 쿠키에 생년월일 없음).
 * 통과 → 1년 체크값 후 다음 화면, 만 14세 미만(403) → 미만 표시 + 안내 → 다음 화면. 입력 오류 · 실패는 같은 단계로 돌려보낸다.
 */
async function submitBrowseBirthDate(request: NextRequest, form: FormData, next: string | null) {
  const backToStep = (error: "birth_date_invalid" | "verification_failed") =>
    redirectToInternalPath(buildAgeCheckPath({ intent: "browse", next, step: "birth_date", error }), 303);

  const birthDate = readSignupBirthDate(form);
  if (!birthDate) return backToStep("birth_date_invalid");

  const passPath = buildAgeCheckPassPath("browse", next);
  try {
    await verifyBackendAge(birthDate);
    const response = redirectToInternalPath(passPath, 303);
    setAgeConfirmedCookie(request, response, AGE_CONFIRMED_BROWSE_MAX_AGE_SECONDS);
    clearUnder14Cookie(request, response);
    return response;
  } catch (error) {
    if (isBackendError(error, "AGE_UNDER_14")) {
      return markUnder14(request, redirectToInternalPath(buildUnder14NoticePath(passPath), 303));
    }
    if (error instanceof BackendApiError && error.status === 400) return backToStep("birth_date_invalid");
    return backToStep("verification_failed");
  }
}

/**
 * 가입 확인 제출(issue #391): 동의 확인 → 백엔드 생년월일 확인 → 확인값 · 동의 버전을 쿠키에 담아 카카오로 보낸다.
 * 실패하면 입력값 없이 오류 코드만 붙여 확인 화면으로 돌려보낸다. 만 14세 미만은 미만 표시 + 안내(issue #515 D-07).
 */
async function submitSignupCheck(
  request: NextRequest,
  form: FormData,
  next: string | null,
  notice: AgeCheckNotice | undefined,
) {
  const backToForm = (error: "birth_date_invalid" | "agreement_required" | "verification_failed") =>
    redirectToInternalPath(buildAgeCheckPath({ intent: "login", next, notice, error }), 303);

  const birthDate = readSignupBirthDate(form);
  if (!birthDate) {
    return backToForm("birth_date_invalid");
  }
  if (form.get("agreeTerms") !== "on" || form.get("agreePrivacy") !== "on") {
    return backToForm("agreement_required");
  }

  try {
    const { data } = await verifyBackendAge(birthDate);
    const response = redirectToInternalPath(buildAgeCheckPassPath("login", next), 303);
    setSignupConsentCookies(
      request,
      response,
      {
        ageVerificationToken: data.ageVerificationToken,
        termsVersion: LEGAL_VERSIONS.terms,
        privacyVersion: LEGAL_VERSIONS.privacy,
      },
      data.expiresInSeconds,
    );
    // 카카오 시작 게이트(INV-AGE-01)를 통과시키는 표시. 수명은 확인값과 같은 10분이다.
    setAgeConfirmedCookie(request, response, AGE_CONFIRMED_LOGIN_MAX_AGE_SECONDS);
    // 만 14세 이상으로 확인됐으니 남은 미만 표시가 카카오 시작을 막지 않게 한다.
    clearUnder14Cookie(request, response);
    return response;
  } catch (error) {
    if (isBackendError(error, "AGE_UNDER_14")) {
      const response = markUnder14(request, redirectToInternalPath(buildUnder14NoticePath(next), 303));
      clearSignupConsentCookies(request, response);
      return response;
    }
    // 400 은 없는 날짜(2월 30일 등) · 너무 먼 과거 · 미래 날짜.
    if (error instanceof BackendApiError && error.status === 400) {
      return backToForm("birth_date_invalid");
    }
    return backToForm("verification_failed");
  }
}

/**
 * 가입 확인 폼의 생년월일(`YYYY-MM-DD`). 연 · 월 · 일 세 칸(2026-12-05)을 합친다.
 * 배포 직후 예전 화면(한 칸 `birthDate`)에서 보낸 제출도 받는다. 숫자가 아닌 값이 섞이면 null.
 */
function readSignupBirthDate(form: FormData): string | null {
  const parts = readBirthDatePartsFromForm(form);
  if (parts.year || parts.month || parts.day) {
    return normalizeBirthDate(toBirthDateValue(parts));
  }
  return normalizeBirthDate(form.get("birthDate"));
}
