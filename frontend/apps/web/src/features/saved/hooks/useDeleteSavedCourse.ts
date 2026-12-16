"use client";

import { usePathname, useRouter } from "next/navigation";
import { useCallback, useState } from "react";
import { needsLogin } from "@/shared/api/error-action";
import { failureMessageFor, isBrowserOffline } from "@/shared/api/network-failure";
import { buildLoginRedirectPath } from "@/shared/lib/login-redirect";
import { useActionHold } from "@/shared/lib/useActionHold";
import type { CourseDeleteResponse } from "@/shared/api/openapi/dayro.openapi";
import { requestSavedCourseDelete } from "../api/delete-saved-course";
import { savedStatic } from "@/shared/static/saved";

export interface UseDeleteSavedCourseOptions {
  /** API 성공 후 목록 소유자가 해당 courseId를 제거하는 데 사용한다. */
  onSuccess?: (courseId: string, response: CourseDeleteResponse) => void;
}

export interface UseDeleteSavedCourseValue {
  deleteCourse: (courseId: string) => Promise<boolean>;
  isPending: boolean;
  error: Error | null;
  /** 직전 삭제 오류를 지운다(모달 재오픈/취소 시 stale error 방지). */
  reset: () => void;
}

/**
 * 저장 코스 삭제의 중복 실행 방지, pending/error, 성공 통지를 소유한다.
 * 로그인 만료 · 탈퇴 계정으로 실패하면 지금 화면을 next 로 로그인 이동한다(오류 정리 3단계 — 저장 · 수정과 같은 규칙).
 */
export function useDeleteSavedCourse(
  options: UseDeleteSavedCourseOptions = {},
): UseDeleteSavedCourseValue {
  const { onSuccess } = options;
  // 삭제 중 연타 막기(hold, 2026-12-16)
  const { held: isPending, run } = useActionHold();
  const [error, setError] = useState<Error | null>(null);
  const router = useRouter();
  const pathname = usePathname();

  const deleteCourse = useCallback(
    async (courseId: string) => {
      const result = await run(async () => {
        setError(null);
        const response = await requestSavedCourseDelete(courseId);
        onSuccess?.(courseId, response);
      });
      if (result.status === "done") {
        return true;
      }
      if (result.status === "skipped") {
        return false;
      }
      const caught = result.error;
      if (needsLogin(caught)) {
        router.push(buildLoginRedirectPath(pathname));
        return false;
      }
      // 끊긴 상태면 "인터넷 연결을 확인해 주세요"(시안 30 · #544) — 그동안은 브라우저 원문(Failed to fetch)이 보였다.
      const nextError = isBrowserOffline()
        ? new Error(failureMessageFor(savedStatic.delete.failed))
        : caught instanceof Error
          ? caught
          : new Error(savedStatic.delete.failed);
      setError(nextError);
      return false;
    },
    [onSuccess, router, pathname, run],
  );

  const reset = useCallback(() => {
    setError(null);
  }, []);

  return { deleteCourse, isPending, error, reset };
}
