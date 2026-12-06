import "server-only";

import { redirect } from "next/navigation";

import type { SessionUser } from "@/shared/api/auth/auth-session";
import { isBackendError } from "@/shared/api/backend/backend-error";
import { getCourseDetailForServerComponent } from "@/shared/api/course/server-course";
import { normalizeSharerName } from "../model/course-share-link";
import {
  buildSavedCourseDetailViewModel,
  type SavedCourseDetailViewModel,
} from "../model/saved-course-detail";
import { savedListNoticePath } from "../model/saved-notice";

export interface SavedCourseDetailPageData {
  course: SavedCourseDetailViewModel;
  /** 공유 미리보기 설명에 넣을 닉네임(issue #187). */
  sharerName: string | null;
}

/**
 * `/saved/[id]` 서버 엔트리 데이터 준비 함수.
 * 현재 로그인 사용자의 저장 코스 상세를 서버에서 읽고 공통 지도 화면 계약으로 정규화한다.
 * 이미 삭제된 코스(`COURSE_NOT_FOUND`)면 저장 목록(삭제 안내)으로 redirect 한다.
 * @param user 서버 가드가 확인한 로그인 사용자. 닉네임을 공유 닉네임으로 사용한다.
 */
export async function getSavedCourseDetailPageData(
  courseId: string,
  user?: Pick<SessionUser, "nickname"> | null,
): Promise<SavedCourseDetailPageData> {
  const response = await getCourseDetailForServerComponent(courseId).catch((error: unknown) => {
    // 이미 삭제된 코스: 다시 시도해도 같은 결과라 오류 화면 대신 저장 목록으로 보내고 안내한다(오류 정리 3단계 잔여).
    if (isBackendError(error, "COURSE_NOT_FOUND")) redirect(savedListNoticePath("deleted"));
    throw error;
  });

  return {
    course: buildSavedCourseDetailViewModel(response.data),
    sharerName: normalizeSharerName(user?.nickname),
  };
}
