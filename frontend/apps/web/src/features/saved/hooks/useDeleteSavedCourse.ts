"use client";

import { usePathname, useRouter } from "next/navigation";
import { useCallback, useRef, useState } from "react";
import { needsLogin } from "@/shared/api/error-action";
import { buildLoginRedirectPath } from "@/shared/lib/login-redirect";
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
  const pendingRef = useRef(false);
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const router = useRouter();
  const pathname = usePathname();

  const deleteCourse = useCallback(
    async (courseId: string) => {
      if (pendingRef.current) {
        return false;
      }

      pendingRef.current = true;
      setIsPending(true);
      setError(null);

      try {
        const response = await requestSavedCourseDelete(courseId);
        onSuccess?.(courseId, response);
        return true;
      } catch (caught) {
        if (needsLogin(caught)) {
          router.push(buildLoginRedirectPath(pathname));
          return false;
        }
        const nextError =
          caught instanceof Error
            ? caught
            : new Error(savedStatic.delete.failed);
        setError(nextError);
        return false;
      } finally {
        pendingRef.current = false;
        setIsPending(false);
      }
    },
    [onSuccess, router, pathname],
  );

  const reset = useCallback(() => {
    setError(null);
  }, []);

  return { deleteCourse, isPending, error, reset };
}
