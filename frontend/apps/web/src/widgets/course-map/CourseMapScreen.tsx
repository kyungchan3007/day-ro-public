"use client";

import { HeartIcon, NavigateIcon } from "@dayro/ui";
import { placeCategoryIcon } from "@/groups/course";
import {
  CourseActionBar,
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
    listTitle,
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
      listTitle={listTitle}
      points={points}
      isEmpty={isEmpty}
      isReordered={isReordered}
      onReorder={reorder}
      onResetOrder={resetOrder}
      footer={
        // 시안 14 `.bar2`: 왼쪽 먹색 테두리 "코스 저장"(하트), 오른쪽 보라 "경로 안내 시작"(보내기 화살표)
        <CourseActionBar
          secondary={{
            label: courseMapStatic.screen.saveCta,
            icon: <HeartIcon size={17} />,
            onClick: openSaveSheet,
            disabled: isEmpty,
          }}
          primary={{
            label: courseMapStatic.screen.routeGuideCta,
            icon: <NavigateIcon size={17} />,
            onClick: startRouteGuide,
            disabled: isEmpty,
          }}
        />
      }
      overlay={
        <SaveCourseSheet
          open={sheetOpen}
          places={orderedPlaces.map((p) => ({ id: p.placeId, name: p.name, icon: placeCategoryIcon(p.category) }))}
          onClose={closeSaveSheet}
          onSubmit={submitSaveSheet}
        />
      }
      toast={toast}
      toastHeart
    />
  );
}
