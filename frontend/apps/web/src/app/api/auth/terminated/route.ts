import type { NextRequest } from "next/server";
import { terminatedResponse } from "@/shared/api/auth/server-termination";

/** Server Component가 쓸 수 없는 인증 쿠키를 정리하고 고정 안내 경로로 이동한다. */
export function GET(request: NextRequest) {
  return terminatedResponse(request, true);
}
