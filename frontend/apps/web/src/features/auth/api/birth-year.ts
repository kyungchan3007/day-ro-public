import { requestBff } from "@/shared/api/bff-client";
import { BFF_ENDPOINTS } from "@/shared/api/endpoints";
import { birthYearResponseSchema } from "@/shared/api/openapi/dayro.openapi";

/** 생년월일 등록 실패 이유. 화면 문구는 이 값으로만 고른다(서버 문구를 그대로 보이지 않는다). */
export type BirthYearFailure = "invalid" | "under14" | "login_required" | "failed";

export class BirthYearError extends Error {
  constructor(readonly reason: BirthYearFailure) {
    super(`birth_year_${reason}`);
    this.name = "BirthYearError";
  }
}

function toFailure(status: number): BirthYearFailure {
  if (status === 400) return "invalid";
  if (status === 403) return "under14";
  if (status === 401) return "login_required";
  return "failed";
}

/**
 * 기존 회원 생년월일 등록 (features/auth BFF 호출, 백엔드 #458).
 * BFF 가 이미 등록됨 · 서버 기능 꺼짐도 성공으로 돌려주므로, 성공이면 바로 코스 생성으로 넘어가면 된다.
 * 해지된 계정(403 + 헤더)은 공통 transport 가 해지 화면으로 보낸다.
 * @param birthDate `YYYY-MM-DD`. 요청 본문으로만 보내고 어디에도 남기지 않는다.
 * @throws BirthYearError 실패 이유와 함께.
 */
export async function requestRegisterBirthYear(birthDate: string): Promise<void> {
  // trailingSlash 설정이라 끝 슬래시를 붙여 리다이렉트 없이 보낸다.
  await requestBff(
    `${BFF_ENDPOINTS.authBirthYear}/`,
    {
      method: "POST",
      headers: { Accept: "application/json", "Content-Type": "application/json" },
      body: JSON.stringify({ birthDate }),
      cache: "no-store",
    },
    {
      schema: birthYearResponseSchema,
      toError: (status) => new BirthYearError(toFailure(status)),
      skipFailureBody: true,
    },
  );
}
