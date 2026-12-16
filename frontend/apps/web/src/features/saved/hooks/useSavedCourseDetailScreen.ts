"use client";

import { useToast } from "@dayro/ui";
import type { ToastDisplay } from "@dayro/ui";
import type { CoursePlaceItem } from "@/entities/course";
import { pickUserFacingErrorMessage } from "@/shared/api/api-error-message";
import { needsLogin } from "@/shared/api/error-action";
import { buildLoginRedirectPath } from "@/shared/lib/login-redirect";
import { useActionHold } from "@/shared/lib/useActionHold";
import { useCoursePreviewOrder, type UseCoursePreviewOrderValue } from "@/groups/course";
import { savedStatic } from "@/shared/static/saved";
import { BOTTOM_TOAST_MS } from "@/shared/ui";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import type { SavedCourseDetailViewModel } from "../model/saved-course-detail";
import { useCourseShareActions, type UseCourseShareActionsValue } from "./useCourseShareActions";
import { buildSavedCourseUpdateRequest } from "../model/saved-course-detail";
import { SavedCourseRequestError } from "../api/saved-course-request-error";
import { requestSavedCourseUpdate } from "../api/update-saved-course";

/** 순서 칸은 `useCoursePreviewOrder`, 공유 칸은 `useCourseShareActions` 와 같은 모양이라 이어받는다(issue #561). */
export interface UseSavedCourseDetailScreenValue
  extends UseCourseShareActionsValue,
    Omit<UseCoursePreviewOrderValue<CoursePlaceItem>, "commitOrder"> {
  toast: ToastDisplay;
  completeEdit: () => Promise<void>;
  canCompleteEdit: boolean;
  /** 수정완료 성공 횟수 — 바뀔 때마다 버튼 체크가 도장처럼 튄다(시안 17). */
  editDoneCount: number;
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
  // 수정완료 연타 막기(hold, 2026-12-16)
  const { held: saving, run } = useActionHold();
  const [editDoneCount, setEditDoneCount] = useState(0);
  // 하단 알림(시안 G)이 올라와 머문 뒤 사라지는 움직임이 끝날 때까지 둔다
  const { display: toast, show } = useToast({ duration: BOTTOM_TOAST_MS });
  const router = useRouter();
  const pathname = usePathname();
  const shareActions = useCourseShareActions({ points, sharerName, show });

  const completeEdit = async () => {
    if (!isReordered) {
      return;
    }

    const result = await run(async () => {
      const request = buildSavedCourseUpdateRequest(course, places);
      await requestSavedCourseUpdate(course.id, request);
    });
    if (result.status === "skipped") {
      return;
    }
    if (result.status === "done") {
      commitOrder();
      setEditDoneCount((count) => count + 1);
      show(savedStatic.detail.editDone, "success");
      return;
    }

    const { error } = result;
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
    editDoneCount,
  };
}
