import type { ReactNode } from "react";

import { EmptyState } from "@/groups/course";
import { Container, AppShell, ToastViewport } from "@/shared/ui";
import { Button, RefreshIcon, renderToast, type ToastDisplay } from "@dayro/ui";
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
  listHint?: string;
  toast?: ToastDisplay;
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
  listHint = "≡ 를 끌어 순서를 바꿔보세요",
  toast,
}: CoursePreviewScreenProps) {
  return (
    <AppShell
      bleed
      nav={nav}
      footer={footer}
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

          <Container className={styles.listSection}>
            <div className={styles.listHeader}>
              <p className={styles.listHint}>{listHint}</p>
              {isReordered && (
                <Button
                  variant="ghost"
                  size="sm"
                  leftIcon={<RefreshIcon size={15} />}
                  onClick={onResetOrder}
                >
                  원래 순서로
                </Button>
              )}
            </div>
            <CoursePlaceList places={places} onReorder={onReorder} />
          </Container>
        </>
      )}

      {overlay}

      <ToastViewport>
        {renderToast(toast)}
      </ToastViewport>
    </AppShell>
  );
}
