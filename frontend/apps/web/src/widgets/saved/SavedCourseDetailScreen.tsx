"use client";

import { CheckIcon, NavigateIcon } from "@dayro/ui";
import { AccountNavBar } from "@/features/auth/nav";
import {
  ShareOptionsSheet,
  useSavedCourseDetailScreen,
  type SavedCourseDetailViewModel,
} from "@/features/saved";
import { CourseActionBar, CoursePreviewScreen } from "@/features/course-map";
import { savedStatic } from "@/shared/static/saved";
import { ROUTES } from "@/shared/config/routes";

export interface SavedCourseDetailScreenProps {
  course: SavedCourseDetailViewModel;
  /** 공유 미리보기 설명에 넣을 닉네임(issue #187). */
  sharerName?: string | null;
}

/**
 * 저장 코스 상세 화면 (widgets/saved, 시안 17).
 * 목록에서 진입한 저장 코스를 공통 지도 화면으로 보여주고, 지도 아래 코스 이름 · 설명과 공유/수정완료 하단 줄을 조합한다.
 * "길안내 공유"는 공유 방법 시트(링크 복사 · 다른 앱으로 공유)를 연다(issue #183).
 * 공유 링크는 데이로 공유 페이지라 미리보기가 "데이로-코스 일정" 카드로 뜬다(issue #187).
 */
export function SavedCourseDetailScreen({
  course,
  sharerName = null,
}: SavedCourseDetailScreenProps) {
  const {
    places,
    points,
    isEmpty,
    isReordered,
    reorder,
    resetOrder,
    toast,
    shareCourse,
    shareSheetOpen,
    canSystemShare,
    closeShareSheet,
    copyShareLink,
    shareViaSystem,
    completeEdit,
    canCompleteEdit,
    editDoneCount,
  } = useSavedCourseDetailScreen(course, sharerName);
  const copy = savedStatic.detail;

  return (
    <>
      <CoursePreviewScreen
        nav={<AccountNavBar backHref={ROUTES.saved} />}
        places={places}
        points={points}
        isEmpty={isEmpty}
        isReordered={isReordered}
        onReorder={reorder}
        onResetOrder={resetOrder}
        courseTitle={course.title}
        courseDescription={course.description}
        listTitle={copy.listTitle}
        footer={
          // 시안 17 `.bar2`: 왼쪽 먹색 테두리 "길안내 공유"(보내기 화살표), 오른쪽 보라 "수정완료"(체크) — 꺼져 있으면 회색 + 위 안내
          <CourseActionBar
            hint={isReordered ? undefined : copy.editHint}
            secondary={{
              label: copy.shareCta,
              icon: <NavigateIcon size={17} />,
              onClick: shareCourse,
            }}
            primary={{
              label: copy.completeEditCta,
              icon: <CheckIcon size={17} />,
              onClick: completeEdit,
              disabled: !canCompleteEdit,
              iconStampKey: editDoneCount,
            }}
          />
        }
        toast={toast}
      />
      <ShareOptionsSheet
        open={shareSheetOpen}
        canSystemShare={canSystemShare}
        onClose={closeShareSheet}
        onCopyLink={copyShareLink}
        onSystemShare={shareViaSystem}
      />
    </>
  );
}
