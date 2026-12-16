"use client";

import { useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

import { useToast, type ToastDisplay } from "@dayro/ui";
import { buildLoginRedirectPath } from "@/shared/lib/login-redirect";
import { useCoursePreviewOrder, type UseCoursePreviewOrderValue } from "@/groups/course";
import { courseMapStatic } from "@/shared/static/course-map";
import { BOTTOM_TOAST_MS } from "@/shared/ui";
import type { CourseSaveDraft } from "../model/save-course";
import type { SituationAnswers } from "@/entities/course";
import type { PlaceCandidate } from "@/shared/api/openapi/dayro.openapi";
import { requestCourseSave } from "../api/save-course";
import { needsLogin } from "@/shared/api/error-action";
import { trackCourseSaved } from "../lib/course-save-outcome";
import { buildCourseSaveRequest } from "../model/save-course";
import { buildNaverRouteDeepLink } from "@/entities/course";
import { savePendingCourseSave } from "../lib/pending-course-save";
import { COURSE_SAVE_MESSAGES } from "../lib/resume-course-save";
import { useResumePendingCourseSave } from "./useResumePendingCourseSave";
import { courseListTitle } from "../model/course-list-title";

/** 순서 칸(places · points · isReordered · reorder · resetOrder)은 `useCoursePreviewOrder` 와 같은 모양이라 이어받는다(issue #561). 기준 순서 = AI 추천 순서. */
export interface UseCourseMapScreenValue extends Omit<UseCoursePreviewOrderValue<PlaceCandidate>, "commitOrder"> {
  /** 목록 제목 "연남동 데이트 코스 · 3곳"(시안 14). */
  listTitle: string;
  sheetOpen: boolean;
  toast: ToastDisplay;
  openSaveSheet: () => void;
  closeSaveSheet: () => void;
  submitSaveSheet: (input: CourseSaveDraft) => Promise<void>;
  startRouteGuide: () => void;
}

/**
 * 확정 코스 화면 orchestration 훅 (features/course-map).
 *
 * 흐름 상태 스냅샷에서 복원된 확정 순서(initialPlaces = 원래 순서)를 기준으로,
 * 사용자가 지도를 보며 드래그로 순서를 바꿀 수 있게 한다(순서 state 는 `useCoursePreviewOrder`).
 * 재정렬 순서는 이 화면의 클라이언트 state 로만 유지하고, "원래 순서로 되돌리기"로 리셋한다.
 * 이 훅은 저장 시트·저장 요청·경로 안내 정책을 조합한다.
 *
 * @param initialPlaces 흐름 상태에서 복원된 원래(AI 추천) 순서. 리셋 기준이자 코스 식별 기준.
 *   상위가 복원 완료 후에만 이 화면을 마운트하므로 초기 state 가 비지 않는다(issue #129).
 * @param stashFlowForLogin 저장 401 로 로그인하러 떠나기 직전 흐름 스냅샷을 맡기는 함수(issue #169).
 *   흐름 소유자(situation)를 이 슬라이스가 직접 import 하지 않도록 화면(위젯)이 넘긴다(역할분담 10단계).
 * @returns 확정 코스 화면이 소비할 상태와 액션 묶음.
 */
export function useCourseMapScreen(
  initialPlaces: readonly PlaceCandidate[],
  answers: SituationAnswers,
  stashFlowForLogin: () => boolean,
): UseCourseMapScreenValue {
  const {
    places: orderedPlaces,
    points,
    isEmpty,
    isReordered,
    reorder,
    resetOrder,
  } = useCoursePreviewOrder(initialPlaces);
  const [sheetOpen, setSheetOpen] = useState(false);
  // 하단 알림(시안 G)이 올라와 머문 뒤 사라지는 움직임이 끝날 때까지 둔다
  const { display: toast, show } = useToast({ duration: BOTTOM_TOAST_MS });
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const rev = searchParams.get("rev") ?? undefined;
  const openSaveSheet = () => setSheetOpen(true);
  const closeSaveSheet = () => setSheetOpen(false);

  // 로그인·회원가입 후 돌아오면 맡겨 둔 저장을 이어서 처리한다(issue #169).
  useResumePendingCourseSave(rev, show);

  /**
   * 코스 저장 제출.
   * 현재 정렬 순서와 상황입력 answers 를 저장 계약으로 조합해 BFF에 전달한다.
   */
  const submitSaveSheet = async (input: CourseSaveDraft) => {
    let request: ReturnType<typeof buildCourseSaveRequest> | undefined;
    try {
      request = buildCourseSaveRequest({
        draft: input,
        answers,
        places: orderedPlaces,
      });
      await requestCourseSave(request);
      trackCourseSaved(request);
      setSheetOpen(false);
      show(COURSE_SAVE_MESSAGES.saved, "success");
    } catch (error) {
      if (needsLogin(error)) {
        // 로그인·회원가입이 새 탭으로 돌아와도 코스 화면과 저장을 이어가도록 맡겨 둔다(issue #169).
        if (rev && request) {
          stashFlowForLogin();
          savePendingCourseSave(rev, request);
        }
        const currentRoute = `${pathname}${
          searchParams.size > 0 ? `?${searchParams.toString()}` : ""
        }`;
        router.push(buildLoginRedirectPath(currentRoute));
      }

      throw error instanceof Error
        ? error
        : new Error(courseMapStatic.screen.saveFailedFallback);
    }
  };

  /**
   * 경로 안내 시작.
   * 현재 정렬 순서의 좌표 있는 장소로 네이버지도 웹 길찾기 URL을 만들어 **새 탭**으로 연다.
   * 현재 코스 화면(이 서비스)은 그대로 유지되고, 네이버지도는 별도 탭에서 열린다.
   * 좌표 유효 장소가 2곳 미만이면 길안내 대신 안내 토스트를 노출한다.
   *
   * 새 탭은 클릭 제스처 안에서 동기적으로 열어야 팝업 차단을 피할 수 있어, 앱 스킴(nmap://)을
   * 먼저 시도한 뒤 지연 폴백하는 방식은 쓰지 않는다. 모바일에서는 새 탭에 뜬 네이버 웹이
   * 자체적으로 "앱으로 열기"를 안내해 네이티브 앱으로 이어진다.
   */
  const startRouteGuide = () => {
    const deepLink = buildNaverRouteDeepLink(points);
    if (!deepLink) {
      show(courseMapStatic.screen.routeGuideUnavailable, "info");
      return;
    }

    window.open(deepLink.webFallbackUrl, "_blank", "noopener,noreferrer");
  };

  return {
    places: orderedPlaces,
    listTitle: courseListTitle(answers, orderedPlaces.length),
    isEmpty,
    points,
    isReordered,
    reorder,
    resetOrder,
    sheetOpen,
    toast,
    openSaveSheet,
    closeSaveSheet,
    submitSaveSheet,
    startRouteGuide,
  };
}
