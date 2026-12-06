"use client";

import { BottomActionBar } from "@/shared/ui";
import { Button } from "@dayro/ui";
import {
  CoursePreviewScreen,
  SaveCourseSheet,
  useCourseMapScreen,
} from "@/features/course-map";
import { useSearchParams } from "next/navigation";
import { AccountNavBar } from "@/features/auth/nav";
// 기본 배럴 대신 좁은 진입점 — 찜 · 공유 라우트에 상황입력 UI 가 실리지 않게(issue #247)
import { useCourseFlowLoginHandoff } from "@/features/situation/handoff";
import { courseMapStatic } from "@/shared/static/course-map";
import type { SituationAnswers } from "@/entities/course";
import type { PlaceCandidate } from "@/shared/api/openapi/dayro.openapi";

export interface CourseMapScreenProps {
  /** 메뉴 로그인 직전 호출(흐름 스냅샷 인계, issue #181). */
  onBeforeLogin?: () => void;
  places: PlaceCandidate[];
  answers: SituationAnswers;
  onBack?: () => void;
}

/**
 * 확정 코스(지도 + 경로) 화면 (widgets/course-map).
 *
 * feature 훅(useCourseMapScreen)이 준비한 상태와 액션을 받아,
 * 지도/장소 리스트/저장 시트/CTA 를 화면에 조합만 한다.
 */
export function CourseMapScreen({
  places,
  answers,
  onBack,
  onBeforeLogin,
}: CourseMapScreenProps) {
  // 저장 401 → 로그인 인계(issue #169): 흐름 스냅샷은 situation 이 맡는다. 지도 기능에는 함수만 넘긴다(역할분담 10단계).
  const rev = useSearchParams().get("rev") ?? undefined;
  const stashFlowForLogin = useCourseFlowLoginHandoff(rev);
  const {
    places: orderedPlaces,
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
  } = useCourseMapScreen(places, answers, stashFlowForLogin);

  return (
    <CoursePreviewScreen
      nav={<AccountNavBar onBack={onBack} onBeforeLogin={onBeforeLogin} />}
      places={orderedPlaces}
      points={points}
      isEmpty={isEmpty}
      isReordered={isReordered}
      onReorder={reorder}
      onResetOrder={resetOrder}
      footer={
        <BottomActionBar>
          <Button
            variant="tonal"
            size="lg"
            fullWidth
            onClick={openSaveSheet}
            disabled={isEmpty}
          >
            {courseMapStatic.screen.saveCta}
          </Button>
          <Button
            variant="primary"
            size="lg"
            fullWidth
            onClick={startRouteGuide}
            disabled={isEmpty}
          >
            {courseMapStatic.screen.routeGuideCta}
          </Button>
        </BottomActionBar>
      }
      overlay={
        <SaveCourseSheet
          open={sheetOpen}
          onClose={closeSaveSheet}
          onSubmit={submitSaveSheet}
        />
      }
      toast={toast}
    />
  );
}
