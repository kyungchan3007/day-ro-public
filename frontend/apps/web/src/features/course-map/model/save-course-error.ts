import { pickUserFacingErrorMessage } from "@/shared/api/api-error-message";
import { CourseSaveRequestError } from "../api/save-course";
import { COURSE_SAVE_MISSING_INFO_MESSAGE } from "./save-course";
import { courseMapStatic } from "@/shared/static/course-map";

/** 저장 시트에는 한국어 안내만 표시하고 검증 오류의 JSON 원문은 숨긴다. */
export function getCourseSaveErrorMessage(error: unknown): string {
  // 상태 코드만으로 차단하면 400의 한국어 비즈니스 안내도 사라진다 → BFF 응답 오류의 한국어 문구는 보여 준다.
  return pickUserFacingErrorMessage(
    error,
    courseMapStatic.saveSheet.failed,
    (e) => e instanceof CourseSaveRequestError || e.message === COURSE_SAVE_MISSING_INFO_MESSAGE,
  );
}
