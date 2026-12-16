import type { ReactNode } from "react";

import { EmptyState } from "@/groups/course";
import { Container, AppShell, BottomToast } from "@/shared/ui";
import { cn } from "@dayro/ui";
import { MenuIcon, ResetOrderIcon, type ToastDisplay } from "@dayro/ui";
import { CourseMap } from "./CourseMap";
import { CoursePlaceList } from "./CoursePlaceList";
import type { CoursePlaceItem, CoursePoint } from "@/entities/course";
import { courseMapStatic } from "@/shared/static/course-map";
import styles from "./css/CoursePreviewScreen.module.css";

export interface CoursePreviewScreenProps {
  /** 상단 바. 세션 · 뒤로가기 정책은 화면(위젯)이 정해 넘긴다 — 이 슬라이스는 auth 를 모른다. */
  nav: ReactNode;
  places: CoursePlaceItem[];
  points: CoursePoint[];
  isEmpty: boolean;
  isReordered: boolean;
  onReorder: (from: number, to: number) => void;
  onResetOrder: () => void;
  footer: ReactNode;
  overlay?: ReactNode;
  emptyText?: ReactNode;
  /** 목록 제목(시안 14 "연남동 데이트 코스 · 3곳" · 17 "코스 순서"). 없으면 오른쪽 안내만. */
  listTitle?: string;
  /** 지도 아래 코스 이름(시안 17 찜한 코스 상세). 없으면 그리지 않는다. */
  courseTitle?: string;
  /** 코스 이름 아래 한 줄 설명(시안 17). 비어 있으면 이름만. */
  courseDescription?: string;
  toast?: ToastDisplay;
  /** 성공 알림에 분홍 하트(시안 G 코스 저장 알림). */
  toastHeart?: boolean;
}

/**
 * 공통 코스 프리뷰 화면 셸 (features/course-map — 확정 코스 지도 · 저장 코스 상세가 함께 쓴다).
 * 지도, 장소 리스트, 순서 리셋, 토스트 영역을 묶고 footer/nav 정책은 화면(위젯)에 연다.
 */
export function CoursePreviewScreen({
  nav,
  places,
  points,
  isEmpty,
  isReordered,
  onReorder,
  onResetOrder,
  footer,
  overlay,
  emptyText,
  listTitle,
  courseTitle,
  courseDescription,
  toast,
  toastHeart,
}: CoursePreviewScreenProps) {
  return (
    <AppShell
      bleed
      nav={nav}
      footer={
        // 알림은 하단 줄 바로 위(시안 G) — 감싸개 기준으로 붙어 하단 줄 높이가 달라도 12px 위에 뜬다.
        <div className={styles.footer}>
          <BottomToast toast={toast} heartOnSuccess={toastHeart} />
          {footer}
        </div>
      }
      className="flex flex-col"
    >
      {isEmpty ? (
        <EmptyState
          illustration="place-checklist"
          title={emptyText ?? courseMapStatic.previewEmpty.title}
          description={emptyText == null ? courseMapStatic.previewEmpty.description : undefined}
          className="flex-1 justify-center"
        />
      ) : (
        <>
          <section className={styles.mapSection} aria-label="코스 지도">
            <CourseMap points={points} />
          </section>

          {courseTitle ? (
            // 시안 17 `.ttl`: 지도 아래 코스 이름 20px 800 · 설명 14px 회색
            <div className={styles.courseHeading}>
              <h2 className={styles.courseTitle}>{courseTitle}</h2>
              {courseDescription ? <p className={styles.courseDescription}>{courseDescription}</p> : null}
            </div>
          ) : null}

          <Container className={cn(styles.listSection, courseTitle && styles.listAfterHeading)}>
            {/* 목록 머리(시안 14 `.lh`): 왼쪽 제목, 오른쪽 "≡ 끌어서 순서 바꾸기" — 순서를 바꾸면 그 자리가 "원래 순서로" 알약 버튼(시안 17 `.rs`). */}
            <div className={styles.listHeader}>
              {listTitle ? <h2 className={styles.listTitle}>{listTitle}</h2> : <span />}
              {isReordered ? (
                <button type="button" className={cn(styles.resetOrder, "focus-ring")} onClick={onResetOrder}>
                  <ResetOrderIcon size={14} />
                  {courseMapStatic.placeList.resetOrder}
                </button>
              ) : (
                <span className={styles.listHint}>
                  <MenuIcon size={14} />
                  {courseMapStatic.placeList.dragHint}
                </span>
              )}
            </div>
            <CoursePlaceList places={places} onReorder={onReorder} />
          </Container>
        </>
      )}

      {overlay}

    </AppShell>
  );
}
