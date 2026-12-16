import { NextRequest } from "next/server";

import { submitBetaSurveyFromRequest } from "@/shared/api/feedback/server-survey";

/**
 * 베타 설문 제출 BFF endpoint (백엔드 Dayro-dev/dayro#406). 비회원 허용.
 * 입력 검증 · 기기 ID 부착 · 오류 정규화는 shared 서버 계층에 위임한다.
 */
export async function POST(request: NextRequest) {
  return submitBetaSurveyFromRequest(request);
}
