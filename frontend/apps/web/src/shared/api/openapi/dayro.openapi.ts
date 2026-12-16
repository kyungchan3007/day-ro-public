import * as z from "zod/mini";
import en from "zod/v4/locales/en.js";
import { MEMBER_TERMINATED_CODE } from "../auth/auth-cookies";
import {
  BFF_ENDPOINTS,
  SITUATION_RETRY_PATH_TEMPLATE,
} from "../endpoints";

// Keep initialization here so production bundling preserves the English locale.
z.config(en());

const apiResponseMetaSchema = z.object({
  success: z.boolean(),
  message: z.string(),
});

const makeApiResponseSchema = <T extends z.ZodMiniType>(dataSchema: T) =>
  z.extend(apiResponseMetaSchema, {
    data: dataSchema,
  });

const apiVoidResponseSchema = z.extend(apiResponseMetaSchema, {
  data: z.null(),
});

const localTimeSchema = z
  .string()
  .check(z.regex(/^\d{2}:\d{2}:\d{2}$/, "HH:mm:ss 형식이어야 합니다."));

export const situationPurposeSchema = z.enum([
  "BLIND_DATE",
  "ANNIVERSARY",
  "CASUAL_DATE",
  "FRIENDS",
]);

export const regionItemSchema = z.object({
  name: z.string().check(z.minLength(1)),
  dong: z.string().check(z.minLength(1)),
  districtIds: z.array(z.string().check(z.minLength(1))),
});

export const regionResponseItemSchema = z.object({
  category: z.string().check(z.minLength(1)),
  regions: z.array(regionItemSchema),
});

/** 장소 응답 공통 필드(추천 후보 · 저장 코스 장소) — 평점 · 영업시간 · 좌표. */
const placeResponseInfoShape = {
  rating: z.nullable(z.number()),
  userRatingCount: z.nullable(z.number().check(z.int())),
  businessHours: z.nullable(z.string()),
  latitude: z.nullable(z.number()),
  longitude: z.nullable(z.number()),
};

export const placeCandidateSchema = z.object({
  placeId: z.string().check(z.minLength(1)),
  name: z.string().check(z.minLength(1)),
  category: z.string().check(z.minLength(1)),
  district: z.string().check(z.minLength(1)),
  address: z.string().check(z.minLength(1)),
  ...placeResponseInfoShape,
  photoUrl: z.optional(z.nullable(z.string())),
  /** 반려견 동반: true 가능 · false 불가 · null 정보 없음 (Google 사용자 제보 기반, 백엔드 PR#307). 이전 응답 호환 위해 optional. */
  allowsDogs: z.optional(z.nullable(z.boolean())),
});

/** 공백만 있는 문자열을 막는다 — 백엔드 `@NotBlank` 대응(사람이 입력하는 공백 기준, 제어 문자 경계는 백엔드가 최종 판정). */
const notBlank = z.regex(/\S/, "공백만 입력할 수 없습니다.");

/**
 * 코스 저장 · 수정 제한 (백엔드 `CourseSaveRequest` · `CourseUpdateRequest` `@Size`, `CoursePlace.MAX_PHOTO_URL_LENGTH`).
 * 저장 시트 입력 제한(features/course-map)도 이 값을 그대로 쓴다 — 단일 출처.
 * 계약 동등성 테스트가 export 값마다 `"safeParse" in value` 를 보므로 숫자는 객체로 묶어 낸다.
 */
export const COURSE_TEXT_LIMITS = {
  titleMax: 15,
  descriptionMax: 20,
  districtIdMax: 64,
  placesMax: 10,
  placeTextMax: 255,
  photoUrlMax: 2048,
} as const;

const placeText = z.optional(z.nullable(z.string().check(z.maxLength(COURSE_TEXT_LIMITS.placeTextMax))));

export const courseSavePlaceItemSchema = z.object({
  placeId: z.string().check(z.minLength(1), z.maxLength(COURSE_TEXT_LIMITS.placeTextMax), notBlank),
  name: z.string().check(z.minLength(1), z.maxLength(COURSE_TEXT_LIMITS.placeTextMax), notBlank),
  category: placeText,
  address: placeText,
  rating: z.optional(z.nullable(z.number())),
  userRatingCount: z.optional(z.nullable(z.number().check(z.int()))),
  businessHours: placeText,
  latitude: z.optional(z.nullable(z.number())),
  longitude: z.optional(z.nullable(z.number())),
  photoUrl: z.optional(z.nullable(z.string().check(z.maxLength(COURSE_TEXT_LIMITS.photoUrlMax)))),
});

export const courseResponsePlaceItemSchema = z.object({
  placeId: z.string().check(z.minLength(1)),
  name: z.string().check(z.minLength(1)),
  category: z.nullable(z.string()),
  address: z.nullable(z.string()),
  ...placeResponseInfoShape,
  photoUrl: z.nullable(z.string()),
});

/** 저장 코스 응답 공통 필드(목록 항목 · 상세). */
const savedCourseHeadShape = {
  id: z.string().check(z.uuid()),
  title: z.string().check(z.minLength(1)),
  description: z.nullable(z.string()),
  regionName: z.string().check(z.minLength(1)),
};

export const courseSummaryItemSchema = z.object({
  ...savedCourseHeadShape,
  purpose: situationPurposeSchema,
  createdAt: z.string().check(z.minLength(1)),
  placeCount: z.number().check(z.int()).check(z.gte(0)),
  thumbnailUrl: z.nullable(z.string()),
});

/**
 * FAQ 문의 제목 · 내용 · 이메일 최대 길이 (백엔드 `InquiryCreateRequest`, PR#218).
 * 문의 폼 검증(features/faq)도 이 값을 그대로 쓴다 — 단일 출처(issue #229).
 * 계약 동등성 테스트가 export 값마다 `"safeParse" in value` 를 보므로 숫자는 객체로 묶어 낸다.
 */
export const INQUIRY_LIMITS = {
  subjectMax: 40,
  bodyMax: 3000,
  emailMax: 254,
} as const;

/**
 * 베타 설문 선택지 코드(백엔드 `BetaSurvey`, Dayro-dev/dayro#406). 화면 문구가 바뀌어도 저장값은 이 코드로 고정된다.
 * 계약 동등성 테스트가 export 값마다 `"safeParse" in value` 를 보므로 배열 · 숫자는 객체로 묶어 낸다.
 */
export const BETA_SURVEY_CODES = {
  gender: ["MALE", "FEMALE"],
  ageBand: ["AGE_20_25", "AGE_26_30", "AGE_31_35", "AGE_36_40", "AGE_41_45", "AGE_46_50", "OTHER"],
  relationshipStatus: ["DATING", "SOME", "MARRIED", "SINGLE", "OTHER"],
  planningMethod: ["MAP_SEARCH", "INSTAGRAM", "BLOG", "FRIEND", "IMPROMPTU", "OTHER"],
} as const;
/** 베타 설문 길이 · 개수 제한(백엔드 `BetaSurvey.MAX_TEXT` · `MAX_OTHER`, `planningMethods @Size(max = 6)`). */
export const BETA_SURVEY_LIMITS = {
  textMax: 3000,
  otherMax: 50,
  planningMax: 6,
} as const;
const betaSurveyScoreSchema = z.number().check(z.int(), z.gte(1), z.lte(5));
const betaSurveyOtherSchema = z.nullable(z.string().check(z.maxLength(BETA_SURVEY_LIMITS.otherMax)));
const betaSurveyOptionalTextSchema = z.nullable(z.string().check(z.maxLength(BETA_SURVEY_LIMITS.textMax)));

/** 백엔드 `@Email` 보다 느슨한 FE 이메일 형식(공백 없는 `_@_._`). 최종 판정은 백엔드 400. */
export const INQUIRY_EMAIL_PATTERN = /\S+@\S+\.\S+/;
/** 공백만 있는 값 거부 (백엔드 `@NotBlank`). */
/** 약관 · 처리방침 동의 기록용 코드(`YYYY-MM-DD` 형식, 화면 시행일과 독립). 백엔드 env `LEGAL_TERMS_VERSION` · `LEGAL_PRIVACY_VERSION` 과 같은 값(issue #391). */
const legalVersionSchema = z.string().check(z.regex(/^\d{4}-\d{2}-\d{2}$/));

/** 생년월일 요청 본문(`YYYY-MM-DD`). 만 14세 확인 · 기존 회원 생년월일 등록이 같은 형식을 쓴다(백엔드 `AgeVerificationRequest`). */
const birthDateRequestSchema = z.object({
  birthDate: z.string().check(z.regex(/^\d{4}-\d{2}-\d{2}$/)),
});

/** 백엔드 `/me` 사용자(MemberResponse). BFF 세션 응답(`authSession.user`)도 같은 정의를 쓴다(issue #391). */
const sessionUserObjectSchema = z.object({
  provider: z.literal("KAKAO"),
  nickname: z.nullable(z.string()),
  profileImage: z.nullable(z.string()),
  joinedAt: z.string().check(z.minLength(1)),
  /** 아래 세 값은 구 백엔드 응답에는 없다(백엔드 #390). */
  termsAgreementRequired: z.optional(z.boolean()),
  /** 이용계약 해지 예정 시각(ISO-8601, UTC). 화면에는 KST 로 표기한다. */
  terminationScheduledAt: z.optional(z.nullable(z.string().check(z.minLength(1)))),
  terminationReason: z.optional(z.nullable(z.string())),
  /** 출생연도를 받아야 하면 true(서버 기능 켜짐 + 출생연도 없음). 출생연도 값 자체는 오지 않는다. 구 백엔드 응답에는 없다(백엔드 #458). */
  birthYearRequired: z.optional(z.boolean()),
});

export const dayroOpenApi = {
  health: {
    path: BFF_ENDPOINTS.health,
    responses: {
      ok: apiVoidResponseSchema,
    },
  },
  auth: {
    paths: {
      kakaoToken: BFF_ENDPOINTS.authKakaoToken,
      ageVerifications: BFF_ENDPOINTS.authAgeVerifications,
      termsAgreements: BFF_ENDPOINTS.authTermsAgreements,
      birthYear: BFF_ENDPOINTS.authBirthYear,
      me: BFF_ENDPOINTS.authMe,
      refresh: BFF_ENDPOINTS.authRefresh,
      terminated: BFF_ENDPOINTS.authTerminated,
      logout: BFF_ENDPOINTS.authLogout,
      withdraw: BFF_ENDPOINTS.authWithdraw,
    },
    schemas: {
      kakaoLoginRequest: z.object({
        code: z.string().check(z.minLength(1)),
        /** 전환 기간에도 계속 보낸다 — 지금 운영 백엔드는 이 값으로 가입을 확인한다(issue #391). */
        age14OrOlderConfirmed: z.boolean(),
        /** `ageVerifications` 에서 받은 만 14세 확인값. 신규 가입이면 백엔드가 필수로 검사한다(백엔드 #390). */
        ageVerificationToken: z.optional(z.string().check(z.minLength(1))),
        /** 로그인 동의 기록용 약관 · 처리방침 코드(`YYYY-MM-DD` 형식, 백엔드 env 값). */
        termsVersion: z.optional(legalVersionSchema),
        privacyVersion: z.optional(legalVersionSchema),
      }),
      /** 생년월일(`YYYY-MM-DD`)은 이 요청 본문으로만 백엔드에 보내고 프론트 어디에도 저장하지 않는다(백엔드는 출생연도만 보관, 처리방침 2026-12-11). */
      ageVerificationRequest: birthDateRequestSchema,
      /** 기존 회원 생년월일 등록(백엔드 #458) — `ageVerificationRequest` 와 같은 형식. 백엔드는 출생연도만 저장한다. */
      birthYearRequest: birthDateRequestSchema,
      ageVerificationResponseData: z.object({
        ageVerificationToken: z.string().check(z.minLength(1)),
        expiresInSeconds: z.number().check(z.int(), z.positive()),
      }),
      termsAgreementRequest: z.object({
        termsVersion: legalVersionSchema,
        privacyVersion: legalVersionSchema,
        age14OrOlderConfirmed: z.boolean(),
      }),
      ageConfirmationRequiredResponse: z.object({
        success: z.literal(false),
        message: z.string(),
        data: z.object({ code: z.literal("AGE_CONFIRMATION_REQUIRED") }),
      }),
      /** 403 및 X-Dayro-Auth-Error: MEMBER_TERMINATED 헤더와 함께 전달한다. */
      memberTerminatedResponse: z.object({
        success: z.literal(false),
        message: z.string(),
        data: z.object({ code: z.literal(MEMBER_TERMINATED_CODE) }),
      }),
      refreshRequest: z.object({
        refreshToken: z.string().check(z.minLength(1)),
      }),
      authResponseData: z.object({
        accessToken: z.string().check(z.minLength(1)),
        refreshToken: z.string().check(z.minLength(1)),
        isNewUser: z.boolean(),
        /** 현재 버전 약관 동의 기록이 없으면 true. 구 백엔드 응답에는 없다(백엔드 #390). */
        termsAgreementRequired: z.optional(z.boolean()),
      }),
      sessionUser: sessionUserObjectSchema,
      authSession: z.object({
        authenticated: z.boolean(),
        user: z.nullable(sessionUserObjectSchema),
      }),
      logoutResponse: apiVoidResponseSchema,
      withdrawResponse: apiVoidResponseSchema,
    },
  },
  situation: {
    paths: {
      regions: BFF_ENDPOINTS.regions,
      popularKeywords: BFF_ENDPOINTS.regionPopularKeywords,
      submit: BFF_ENDPOINTS.situations,
      retry: SITUATION_RETRY_PATH_TEMPLATE,
    },
    schemas: {
      purpose: situationPurposeSchema,
      situationInputRequest: z.object({
        startTime: localTimeSchema,
        endTime: localTimeSchema,
        districtId: z.string().check(z.minLength(1), notBlank),
        purpose: situationPurposeSchema,
        /** 코스 장소 수. 백엔드 `@NotNull @Min(2) @Max(5)` (#270 · issue #271). */
        placeCount: z.number().check(z.int(), z.gte(2), z.lte(5)),
      }),
      placeCandidate: placeCandidateSchema,
      regionItem: regionItemSchema,
      regionResponseItem: regionResponseItemSchema,
    },
  },
  course: {
    paths: {
      save: BFF_ENDPOINTS.courses,
      list: BFF_ENDPOINTS.courses,
      detail: `${BFF_ENDPOINTS.courses}/:id`,
      update: `${BFF_ENDPOINTS.courses}/:id`,
      delete: `${BFF_ENDPOINTS.courses}/:id`,
    },
    schemas: {
      saveRequest: z.object({
        title: z.string().check(z.minLength(1, { abort: true }), z.maxLength(COURSE_TEXT_LIMITS.titleMax), notBlank),
        description: z.optional(z.nullable(z.string().check(z.maxLength(COURSE_TEXT_LIMITS.descriptionMax)))),
        districtId: z.string().check(z.minLength(1), z.maxLength(COURSE_TEXT_LIMITS.districtIdMax), notBlank),
        purpose: situationPurposeSchema,
        startTime: localTimeSchema,
        endTime: localTimeSchema,
        places: z.array(courseSavePlaceItemSchema).check(z.minLength(1), z.maxLength(COURSE_TEXT_LIMITS.placesMax)),
      }),
      updateRequest: z.object({
        title: z.string().check(z.minLength(1, { abort: true }), z.maxLength(COURSE_TEXT_LIMITS.titleMax), notBlank),
        description: z.optional(z.nullable(z.string().check(z.maxLength(COURSE_TEXT_LIMITS.descriptionMax)))),
        placeIds: z.array(z.string().check(z.minLength(1), notBlank)).check(z.minLength(1)),
      }),
      savePlaceItem: courseSavePlaceItemSchema,
      responsePlaceItem: courseResponsePlaceItemSchema,
      responseData: z.object({
        ...savedCourseHeadShape,
        regionCategory: z.string().check(z.minLength(1)),
        purpose: situationPurposeSchema,
        startTime: localTimeSchema,
        endTime: localTimeSchema,
        places: z.array(courseResponsePlaceItemSchema),
        createdAt: z.string().check(z.minLength(1)),
      }),
      summaryItem: courseSummaryItemSchema,
      summaryListResponseData: z.array(courseSummaryItemSchema),
    },
  },
  /** FAQ 문의하기 (`POST /api/inquiries`, BE PR#218 · issue #224). 비회원 허용. */
  inquiry: {
    paths: {
      create: BFF_ENDPOINTS.inquiries,
    },
    schemas: {
      createRequest: z.object({
        subject: z.string().check(z.maxLength(INQUIRY_LIMITS.subjectMax), notBlank),
        body: z.string().check(z.maxLength(INQUIRY_LIMITS.bodyMax), notBlank),
        email: z.string().check(z.maxLength(INQUIRY_LIMITS.emailMax), z.regex(INQUIRY_EMAIL_PATTERN, "이메일 형식이 아닙니다.")),
      }),
      createResponseData: z.object({
        inquiryId: z.string().check(z.uuid()),
      }),
    },
  },
  /**
   * 베타 설문 제출 (`POST /api/surveys/beta`, Dayro-dev/dayro#406). 비회원 허용, 201.
   * 오류: 400 `INVALID_INPUT_VALUE` · 409 `SURVEY_ALREADY_SUBMITTED` · 429 `TOO_MANY_REQUESTS`.
   * '기타'(`OTHER`)일 때 직접 입력이 필수인 규칙은 백엔드 서비스가 검사하고, 화면 검사는 features/survey model 이 맡는다.
   */
  survey: {
    paths: {
      betaSubmit: BFF_ENDPOINTS.surveyBeta,
    },
    schemas: {
      betaSubmitRequest: z.object({
        agreed: z.literal(true),
        gender: z.enum(BETA_SURVEY_CODES.gender),
        ageBand: z.enum(BETA_SURVEY_CODES.ageBand),
        ageOther: betaSurveyOtherSchema,
        relationshipStatus: z.enum(BETA_SURVEY_CODES.relationshipStatus),
        relationshipOther: betaSurveyOtherSchema,
        planningMethods: z
          .array(z.enum(BETA_SURVEY_CODES.planningMethod))
          .check(z.minLength(1), z.maxLength(BETA_SURVEY_LIMITS.planningMax)),
        planningOther: betaSurveyOtherSchema,
        painPoint: z.string().check(z.maxLength(BETA_SURVEY_LIMITS.textMax), notBlank),
        overallRating: betaSurveyScoreSchema,
        recommendScore: betaSurveyScoreSchema,
        understandScore: betaSurveyScoreSchema,
        inputEaseScore: betaSurveyScoreSchema,
        matchScore: betaSurveyScoreSchema,
        visitIntentScore: betaSurveyScoreSchema,
        reuseIntentScore: betaSurveyScoreSchema,
        featureRequest: betaSurveyOptionalTextSchema,
        improvement: betaSurveyOptionalTextSchema,
      }),
      betaSubmitResponseData: z.object({
        id: z.string().check(z.uuid()),
      }),
    },
  },
} as const;

export const authOpenApi = dayroOpenApi.auth;
export const situationOpenApi = dayroOpenApi.situation;
export const courseOpenApi = dayroOpenApi.course;
export const healthOpenApi = dayroOpenApi.health;
export const inquiryOpenApi = dayroOpenApi.inquiry;
export const surveyOpenApi = dayroOpenApi.survey;

export const kakaoLoginRequestSchema = authOpenApi.schemas.kakaoLoginRequest;
export const ageConfirmationRequiredResponseSchema = authOpenApi.schemas.ageConfirmationRequiredResponse;
export const ageVerificationRequestSchema = authOpenApi.schemas.ageVerificationRequest;
export const ageVerificationResponseSchema = makeApiResponseSchema(authOpenApi.schemas.ageVerificationResponseData);
export const termsAgreementRequestSchema = authOpenApi.schemas.termsAgreementRequest;
export const termsAgreementResponseSchema = apiVoidResponseSchema;
/** 기존 회원 생년월일 등록(백엔드 #458): 요청은 `ageVerifications` 와 같은 형식, 성공 응답은 data 없음. */
export const birthYearRequestSchema = authOpenApi.schemas.birthYearRequest;
export const birthYearResponseSchema = apiVoidResponseSchema;
export const refreshRequestSchema = authOpenApi.schemas.refreshRequest;
export const authResponseDataSchema = authOpenApi.schemas.authResponseData;
export const authResponseSchema = makeApiResponseSchema(authResponseDataSchema);
export const sessionUserSchema = authOpenApi.schemas.sessionUser;
export const authSessionSchema = authOpenApi.schemas.authSession;
export const logoutResponseSchema = authOpenApi.schemas.logoutResponse;
export const withdrawResponseSchema = authOpenApi.schemas.withdrawResponse;

export const situationInputRequestSchema =
  situationOpenApi.schemas.situationInputRequest;
export const courseCandidateResponseDataSchema = z.object({
  places: z.array(placeCandidateSchema),
  requestId: z.string().check(z.minLength(1)),
  remainingRetries: z.number().check(z.int()).check(z.gte(0)),
  /**
   * 오늘(그 사람 첫 사용부터 24시간) 더 만들 수 있는 처음 코스 수(백엔드 `CourseCandidateResponse`, 2026-12-13).
   * 백엔드는 항상 보내지만 optional — 배포 전 sessionStorage 에 남은 응답 기록이 버려지지 않게 한다. 없으면 "모름".
   */
  remainingGenerations: z.optional(z.number().check(z.int()).check(z.gte(0))),
});
export const courseCandidateResponseSchema = makeApiResponseSchema(
  courseCandidateResponseDataSchema,
);
export const regionsResponseSchema = makeApiResponseSchema(
  z.array(regionResponseItemSchema),
);
export const regionPopularKeywordsResponseSchema = makeApiResponseSchema(
  z.array(regionItemSchema),
);
export const courseSaveRequestSchema = courseOpenApi.schemas.saveRequest;
export const courseUpdateRequestSchema = courseOpenApi.schemas.updateRequest;
export const courseSaveResponseDataSchema = courseOpenApi.schemas.responseData;
export const courseSaveResponseSchema = makeApiResponseSchema(
  courseSaveResponseDataSchema,
);
export const courseDetailResponseDataSchema = courseOpenApi.schemas.responseData;
export const courseDetailResponseSchema = makeApiResponseSchema(
  courseDetailResponseDataSchema,
);
export const courseUpdateResponseDataSchema = courseOpenApi.schemas.responseData;
export const courseUpdateResponseSchema = makeApiResponseSchema(
  courseUpdateResponseDataSchema,
);
export const courseDeleteResponseSchema = apiVoidResponseSchema;
export const courseSummaryItemResponseSchema = courseOpenApi.schemas.summaryItem;
export const courseSummaryListResponseDataSchema =
  courseOpenApi.schemas.summaryListResponseData;
export const courseSummaryListResponseSchema = makeApiResponseSchema(
  courseSummaryListResponseDataSchema,
);
export const healthResponseSchema = healthOpenApi.responses.ok;

export const inquiryCreateRequestSchema = inquiryOpenApi.schemas.createRequest;
export const inquiryCreateResponseDataSchema = inquiryOpenApi.schemas.createResponseData;
export const inquiryCreateResponseSchema = makeApiResponseSchema(inquiryCreateResponseDataSchema);

export const betaSurveySubmitRequestSchema = surveyOpenApi.schemas.betaSubmitRequest;
export const betaSurveySubmitResponseDataSchema = surveyOpenApi.schemas.betaSubmitResponseData;
export const betaSurveySubmitResponseSchema = makeApiResponseSchema(betaSurveySubmitResponseDataSchema);

export type ApiResponseMeta = z.infer<typeof apiResponseMetaSchema>;
export type ApiVoidResponse = z.infer<typeof apiVoidResponseSchema>;
export type KakaoLoginRequest = z.infer<typeof kakaoLoginRequestSchema>;
export type AgeVerificationRequest = z.infer<typeof ageVerificationRequestSchema>;
export type AgeVerificationResponse = z.infer<typeof ageVerificationResponseSchema>;
export type TermsAgreementRequest = z.infer<typeof termsAgreementRequestSchema>;
export type BirthYearRequest = z.infer<typeof birthYearRequestSchema>;
export type RefreshRequest = z.infer<typeof refreshRequestSchema>;
export type AuthResponseData = z.infer<typeof authResponseDataSchema>;
export type AuthResponse = z.infer<typeof authResponseSchema>;
export type SessionUserResponseData = z.infer<typeof sessionUserSchema>;
export type AuthSession = z.infer<typeof authSessionSchema>;
export type LogoutResponse = z.infer<typeof logoutResponseSchema>;
export type WithdrawResponse = z.infer<typeof withdrawResponseSchema>;
export type SituationPurpose = z.infer<typeof situationPurposeSchema>;
export type SituationInputRequest = z.infer<typeof situationInputRequestSchema>;
export type PlaceCandidate = z.infer<typeof placeCandidateSchema>;
export type CourseCandidateResponseData = z.infer<
  typeof courseCandidateResponseDataSchema
>;
export type CourseCandidateResponse = z.infer<
  typeof courseCandidateResponseSchema
>;
export type RegionItem = z.infer<typeof regionItemSchema>;
export type RegionResponseItem = z.infer<typeof regionResponseItemSchema>;
export type RegionsResponse = z.infer<typeof regionsResponseSchema>;
export type RegionPopularKeywordsResponse = z.infer<
  typeof regionPopularKeywordsResponseSchema
>;
export type CourseSavePlaceItem = z.infer<typeof courseSavePlaceItemSchema>;
export type CourseResponsePlaceItem = z.infer<typeof courseResponsePlaceItemSchema>;
export type CourseSaveRequest = z.infer<typeof courseSaveRequestSchema>;
export type CourseUpdateRequest = z.infer<typeof courseUpdateRequestSchema>;
export type CourseSaveResponseData = z.infer<typeof courseSaveResponseDataSchema>;
export type CourseSaveResponse = z.infer<typeof courseSaveResponseSchema>;
export type CourseUpdateResponseData = z.infer<
  typeof courseUpdateResponseDataSchema
>;
export type CourseUpdateResponse = z.infer<typeof courseUpdateResponseSchema>;
export type CourseDeleteResponse = z.infer<typeof courseDeleteResponseSchema>;
export type CourseDetailResponseData = z.infer<typeof courseDetailResponseDataSchema>;
export type CourseDetailResponse = z.infer<typeof courseDetailResponseSchema>;
export type CourseSummaryItem = z.infer<typeof courseSummaryItemResponseSchema>;
export type CourseSummaryListResponseData = z.infer<
  typeof courseSummaryListResponseDataSchema
>;
export type CourseSummaryListResponse = z.infer<
  typeof courseSummaryListResponseSchema
>;
export type HealthResponse = z.infer<typeof healthResponseSchema>;
export type InquiryCreateRequest = z.infer<typeof inquiryCreateRequestSchema>;
export type InquiryCreateResponse = z.infer<typeof inquiryCreateResponseSchema>;
export type BetaSurveySubmitRequest = z.infer<typeof betaSurveySubmitRequestSchema>;
export type BetaSurveySubmitResponse = z.infer<typeof betaSurveySubmitResponseSchema>;
