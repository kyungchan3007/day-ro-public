import { BffRequestError } from "@/shared/api/bff-request-error";

/** 저장 코스 수정 · 삭제 BFF 요청이 실패했을 때 던지는 예외. */
export class SavedCourseRequestError extends BffRequestError {
  constructor(status: number, message: string) {
    super("SavedCourseRequestError", status, message);
  }
}
