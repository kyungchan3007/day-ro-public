import "server-only";

import { NextRequest, NextResponse } from "next/server";

import { bffErrorResponse, bffFailure } from "../backend/backend-error";
import { forwardedForHeader, requestBackend } from "../backend/backend-request";
import { readClientIp } from "../backend/client-ip";
import { BFF_MESSAGES } from "../bff-messages";
import {
  betaSurveySubmitRequestSchema,
  betaSurveySubmitResponseSchema,
  type BetaSurveySubmitRequest,
  type BetaSurveySubmitResponse,
} from "../openapi/dayro.openapi";
import { isSecureRequest } from "../auth/server-auth-cookies";
import { BFF_ENDPOINTS } from "../endpoints";
import { DEVICE_ID_HEADER, resolveUuidCookie } from "../backend/server-device-id";
import { BACKEND_ENDPOINTS } from "../backend/backend-endpoints";

/**
 * 설문 중복 제출 방지용 기기 ID 쿠키(백엔드 Dayro-dev/dayro#406).
 * 비회원 기기 쿠키(`dayro_device_id`)는 경로가 `/api/situations` 로 묶여 설문 요청에 실리지 않아 따로 둔다.
 * 값은 UUID 뿐이고(백엔드는 UUID 만 중복 확인에 쓰고 해시로만 보관), 설문 요청에만 실리도록 경로를 한정한다.
 */
export const SURVEY_DEVICE_COOKIE_NAME = "dayro_survey_device_id";
/** 설문 요청에만 실리게 BFF 설문 경로의 상위(`/api/surveys`)로 한정한다. */
const SURVEY_DEVICE_COOKIE_PATH = BFF_ENDPOINTS.surveyBeta.slice(0, BFF_ENDPOINTS.surveyBeta.lastIndexOf("/"));
/** 백엔드 중복 표시 보관 기간(120일)과 맞춘다. */
const SURVEY_DEVICE_MAX_AGE_SECONDS = 60 * 60 * 24 * 120;

/**
 * 외부 백엔드 `POST /api/surveys/beta` 호출. 회원 토큰은 보내지 않는다(설문은 개인 식별 정보를 받지 않음).
 * 접속 IP 를 X-Forwarded-For 로 넘겨 백엔드 IP당 시간당 제한이 사람별로 걸리게 한다(문의 BFF 와 같음).
 * 넘기지 않으면 모든 요청이 프론트 서버 IP 하나로 보여 링크를 함께 받은 사용자들이 같은 제한을 나눠 쓴다.
 * 백엔드는 IP 를 저장하지 않는다.
 * @param payload 계약을 통과한 제출 본문.
 * @param options 중복 제출 방지용 기기 ID(헤더로만 전달) · 접속 IP.
 */
export async function submitBackendBetaSurvey(
  payload: BetaSurveySubmitRequest,
  options: { deviceId: string; clientIp: string | null },
): Promise<BetaSurveySubmitResponse> {
  return requestBackend(
    BACKEND_ENDPOINTS.surveyBeta,
    {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        [DEVICE_ID_HEADER]: options.deviceId,
        ...forwardedForHeader(options.clientIp),
      },
      body: JSON.stringify(payload),
    },
    (json) => betaSurveySubmitResponseSchema.parse(json),
    BFF_MESSAGES.survey.sendFailed,
  );
}

/**
 * 베타 설문 BFF 요청 처리: 입력 계약 검증(400) → 기기 ID 를 붙여 백엔드 전달 → 응답 계약 검증.
 * 409(이미 참여) · 429 · 400 은 상태를 그대로 넘겨 화면이 구분한다. 새로 만든 기기 ID 는 성공 · 실패 모두 쿠키로 남긴다.
 */
export async function submitBetaSurveyFromRequest(request: NextRequest) {
  const parsed = betaSurveySubmitRequestSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return bffFailure(BFF_MESSAGES.survey.invalidRequest, 400);
  }

  const device = resolveUuidCookie(request, SURVEY_DEVICE_COOKIE_NAME);
  let response: NextResponse;
  try {
    const result = await submitBackendBetaSurvey(parsed.data, {
      deviceId: device.deviceId,
      clientIp: readClientIp(request.headers),
    });
    response = NextResponse.json(result, { status: 201 });
  } catch (error) {
    response = bffErrorResponse(error, BFF_MESSAGES.survey.sendFailed);
  }

  if (device.issued) {
    response.cookies.set(SURVEY_DEVICE_COOKIE_NAME, device.deviceId, {
      httpOnly: true,
      sameSite: "lax",
      secure: isSecureRequest(request),
      path: SURVEY_DEVICE_COOKIE_PATH,
      maxAge: SURVEY_DEVICE_MAX_AGE_SECONDS,
    });
  }
  return response;
}
