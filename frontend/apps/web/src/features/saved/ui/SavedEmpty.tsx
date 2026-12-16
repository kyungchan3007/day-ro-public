"use client";

import { cn } from "@dayro/ui";
import { EmptyState } from "@/groups/course";
import { motionClass } from "@/shared/ui/motion";
import { savedStatic } from "@/shared/static/saved";
import { useSavedEmpty } from "../hooks/useSavedEmpty";
import styles from "./css/SavedEmpty.module.css";

/**
 * 찜한 코스 빈 상태 (features/saved 조각, 시안 16 `.em`).
 *
 * 저장한 코스가 없을 때 장소 체크리스트 그림 + 안내 문구 + '코스 만들러 가기' 보라 버튼을 보여준다(문구 그대로, 움직임 없음).
 * 빈 상태 틀(`EmptyState`)은 코스 묶음 공용 컴포넌트를 재사용한다(issue #227). 이동 정책은
 * `useSavedEmpty` 훅이 소유하고, 이 컴포넌트는 핸들러를 버튼에 바인딩만 한다.
 */
export function SavedEmpty() {
  const { goToCreateCourse } = useSavedEmpty();
  const { title, desc, ctaLabel } = savedStatic.empty;

  return (
    <EmptyState
      size="lg"
      illustration="place-checklist"
      title={title}
      description={desc}
      action={
        <button
          type="button"
          onClick={goToCreateCourse}
          className={cn(styles.cta, motionClass.pressable, "focus-ring")}
        >
          {ctaLabel}
        </button>
      }
    />
  );
}
