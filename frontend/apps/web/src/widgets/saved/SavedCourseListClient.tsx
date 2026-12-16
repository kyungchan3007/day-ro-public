"use client";

import {
  SavedCourseCard,
  SavedEmpty,
  useSavedListScreen,
} from "@/features/saved";
import type { SavedCourseCardViewModel } from "@/features/saved";
import { ConfirmDialog, TrashIcon } from "@dayro/ui";
import { Reveal, RollingNumber } from "@/shared/ui/motion";
import { savedStatic } from "@/shared/static/saved";
import styles from "./css/SavedListScreen.module.css";
import { savedCourseDetailPath } from "@/shared/config/routes";
import { prefetchCourseMap } from "./lib/prefetch-course-map";

export interface SavedCourseListClientProps {
  initialCourses: SavedCourseCardViewModel[];
}

/**
 * 찜한 코스 목록의 상호작용 부분(클라이언트 경계).
 *
 * 상태·삭제 orchestration은 `useSavedListScreen`이 소유하고, 이 컴포넌트는
 * 값과 핸들러를 카드/모달 JSX에 바인딩만 한다. AppShell·NavBar 등 정적 영역은
 * 상위 서버 컴포넌트(SavedListScreen)에 남겨 클라이언트 번들을 최소화한다.
 * 시안 16: 머리 "저장한 코스 n개"(카운트업 · 굴림) + "최근 저장 순", 카드 젖힘 등장 하나씩.
 */
export function SavedCourseListClient({
  initialCourses,
}: SavedCourseListClientProps) {
  const {
    cards,
    courseCount,
    listRef,
    pendingDeleteCourse,
    isDeleting,
    deleteError,
    requestDelete,
    cancelDelete,
    confirmDelete,
  } = useSavedListScreen(initialCourses);
  const { list } = savedStatic;

  if (cards.length === 0) {
    return <SavedEmpty />;
  }

  return (
    <>
      <div className={styles.top}>
        <p className={styles.count}>
          {list.countPrefix}
          <RollingNumber value={courseCount} className={styles.countValue} />
          {list.countSuffix}
        </p>
        <span className={styles.sort}>{list.sortLabel}</span>
      </div>
      <Reveal as="ul" ref={listRef} aria-label="찜한 코스 목록" className={styles.list}>
        {cards.map((card) => (
          <li key={card.id} data-course-id={card.id}>
            <SavedCourseCard
              href={savedCourseDetailPath(card.id)}
              name={card.name}
              desc={card.desc}
              placeCount={card.placeCount}
              meta={card.meta}
              trailStart={card.trailStart}
              removal={card.removal}
              removalShift={card.removalShift}
              onRequestDelete={() => requestDelete(card.id)}
              onNavigateIntent={prefetchCourseMap}
            />
          </li>
        ))}
      </Reveal>

      <ConfirmDialog
        open={pendingDeleteCourse !== null}
        onClose={cancelDelete}
        icon={<TrashIcon size={22} className="text-danger" aria-hidden="true" />}
        title={savedStatic.delete.confirmTitle}
        body={
          <>
            {pendingDeleteCourse
              ? savedStatic.delete.confirmBody(pendingDeleteCourse.name)
              : null}
            {deleteError ? (
              <span className="mt-2 block text-danger">
                {deleteError.message}
              </span>
            ) : null}
          </>
        }
        confirmLabel={savedStatic.delete.confirmLabel}
        confirmTone="danger"
        cancelLabel={savedStatic.delete.cancelLabel}
        onConfirm={confirmDelete}
        pending={isDeleting}
      />
    </>
  );
}
