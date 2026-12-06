"use client";

import { useToast } from "@dayro/ui";
import type { ToastDisplay } from "@dayro/ui";
import type { CoursePlaceItem, CoursePoint } from "@/entities/course";
import { pickUserFacingErrorMessage } from "@/shared/api/api-error-message";
import { needsLogin } from "@/shared/api/error-action";
import { buildLoginRedirectPath } from "@/shared/lib/login-redirect";
import { useCoursePreviewOrder } from "@/groups/course";
import { savedStatic } from "@/shared/static/saved";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import type { SavedCourseDetailViewModel } from "../model/saved-course-detail";
import { useCourseShareActions } from "./useCourseShareActions";
import { buildSavedCourseUpdateRequest } from "../model/saved-course-detail";
import { SavedCourseRequestError } from "../api/saved-course-request-error";
import { requestSavedCourseUpdate } from "../api/update-saved-course";

export interface UseSavedCourseDetailScreenValue {
  places: CoursePlaceItem[];
  isEmpty: boolean;
  points: CoursePoint[];
  isReordered: boolean;
  reorder: (from: number, to: number) => void;
  resetOrder: () => void;
  toast: ToastDisplay;
  /** "길안내 공유": 공유 방법 시트를 연다(장소가 부족하면 안내). */
  shareCourse: () => Promise<void>;
  shareSheetOpen: boolean;
  canSystemShare: boolean;
  closeShareSheet: () => void;
  /** 시트 "링크 복사". */
  copyShareLink: () => Promise<void>;
  /** 시트 "다른 앱으로 공유". 실패하면 링크 복사로 대신한다. */
  shareViaSystem: () => Promise<void>;
  completeEdit: () => Promise<void>;
  canCompleteEdit: boolean;
}

/**
 * 저장 코스 상세 화면 orchestration 훅.
 * 공통 순서 변경 규칙과 공유/수정완료 CTA 정책을 묶어 saved widget 에 제공한다.
 * 공유 동작(방법 시트 · 링크 복사 · 시스템 공유)은 `useCourseShareActions` 가 맡는다(issue #183 · #192).
 */
export function useSavedCourseDetailScreen(
  course: SavedCourseDetailViewModel,
  sharerName: string | null = null,
): UseSavedCourseDetailScreenValue {
  const { places, points, isEmpty, isReordered, reorder, resetOrder, commitOrder } =
    useCoursePreviewOrder<CoursePlaceItem>(course.places);
  const [saving, setSaving] = useState(false);
  const { display: toast, show } = useToast();
  const router = useRouter();
  const pathname = usePathname();
  const shareActions = useCourseShareActions({ points, sharerName, show });

  const completeEdit = async () => {
    if (!isReordered || saving) {
      return;
    }

    setSaving(true);

    try {
      const request = buildSavedCourseUpdateRequest(course, places);
      await requestSavedCourseUpdate(course.id, request);
      commitOrder();
      show(savedStatic.detail.editDone, "success");
    } catch (error) {
      if (needsLogin(error)) {
        router.push(buildLoginRedirectPath(pathname));
        return;
      }

      // 영어 검증 문구 · 계약(zod) 오류 원문은 숨기고, BFF 의 한국어 안내만 그대로 보인다(코스 저장과 같은 규칙).
      show(
        pickUserFacingErrorMessage(
          error,
          savedStatic.detail.editFailed,
          (e) => e instanceof SavedCourseRequestError,
        ),
        "info",
      );
    } finally {
      setSaving(false);
    }
  };

  return {
    places,
    isEmpty,
    points,
    isReordered,
    reorder,
    resetOrder,
    toast,
    ...shareActions,
    completeEdit,
    canCompleteEdit: isReordered && !saving,
  };
}
