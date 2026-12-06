import { NextRequest } from "next/server";
import {
  buildAgeCheckPassPath,
  buildAgeCheckPath,
  normalizeBirthDate,
  parseAgeCheckAnswer,
  parseAgeCheckIntent,
  parseAgeCheckNotice,
  BIRTH_DATE_FIELD,
  readBirthDatePartsFromForm,
  toBirthDateValue,
  type AgeCheckNotice,
  sanitizeLoginNextPath,
} from "@/features/auth/routing";
import {
  AGE_CONFIRMED_BROWSE_MAX_AGE_SECONDS,
  AGE_CONFIRMED_LOGIN_MAX_AGE_SECONDS,
} from "@/shared/api/auth/auth-cookies";
import { BackendApiError, isBackendError } from "@/shared/api/backend/backend-error";
import {
  clearAgeConfirmedCookie,
  clearSignupConsentCookies,
  redirectToInternalPath,
  setAgeConfirmedCookie,
  setSignupConsentCookies,
  verifyBackendAge,
} from "@/shared/api/auth/server-auth";
import { LEGAL_VERSIONS } from "@/shared/static/legal";
import { decodeNextPathParam } from "@/shared/lib/next-path-param";

/**
 * 만 14세 확인 제출 (issue #324 · #391). JS 없이도 동작하도록 폼 POST 를 받아 이동시킨다.
 * - 둘러보기: 네 / 아니요 체크값.
 * - 로그인(가입 확인): 생년월일 + 약관 · 처리방침 동의. 생년월일은 백엔드 확인에만 쓰고 URL · 쿠키 · 로그에 남기지 않는다.
 * 만 14세 미만은 쿠키를 남기지 않고, 이전 확인값도 지운다.
 */
export async function POST(request: NextRequest) {
  const form = await request.formData().catch(() => null);
  const intent = parseAgeCheckIntent(form?.get("intent"));
  const rawNext = form?.get("next");
  const next = sanitizeLoginNextPath(decodeNextPathParam(typeof rawNext === "string" ? rawNext : null));
  // 가입 거절로 온 경우 안내를 유지해야 남은 토큰이 있어도 폼을 건너뛰지 않는다.
  const notice = parseAgeCheckNotice(form?.get("notice"));

  // 가입 확인 폼은 생년월일 칸(연 · 월 · 일, 배포 직후 예전 화면은 한 칸)을 늘 보낸다.
  if (intent === "login" && (form?.has(BIRTH_DATE_FIELD.year) || form?.has("birthDate"))) {
    return submitSignupCheck(request, form, next, notice);
  }

  const answer = parseAgeCheckAnswer(form?.get("answer"));

  if (answer === "14_or_older") {
    const response = redirectToInternalPath(buildAgeCheckPassPath(intent, next), 303);
    setAgeConfirmedCookie(
      request,
      response,
      intent === "login" ? AGE_CONFIRMED_LOGIN_MAX_AGE_SECONDS : AGE_CONFIRMED_BROWSE_MAX_AGE_SECONDS,
    );
    return response;
  }

  if (answer === "under_14") {
    const response = redirectToInternalPath(buildAgeCheckPath({ intent, next, result: "under14", notice }), 303);
    clearAgeConfirmedCookie(request, response);
    return response;
  }

  return redirectToInternalPath(buildAgeCheckPath({ intent, next, notice }), 303);
}

/**
 * 가입 확인 제출(issue #391): 동의 확인 → 백엔드 생년월일 확인 → 확인값 · 동의 버전을 쿠키에 담아 카카오로 보낸다.
 * 실패하면 입력값 없이 오류 코드만 붙여 확인 화면으로 돌려보낸다.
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
    return response;
  } catch (error) {
    if (isBackendError(error, "AGE_UNDER_14")) {
      const response = redirectToInternalPath(
        buildAgeCheckPath({ intent: "login", next, result: "under14", notice }),
        303,
      );
      clearAgeConfirmedCookie(request, response);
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
