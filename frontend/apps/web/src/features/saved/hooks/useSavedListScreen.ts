"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type RefObject } from "react";

import { usePrefersReducedMotion } from "@/shared/ui/motion";
import type { SavedCourseCardViewModel } from "../model/saved-course";
import {
  SAVED_CARD_COLLAPSE_MS,
  savedCardRemoval,
  trailStartStep,
  type SavedCardRemoval,
} from "../model/saved-list-motion";
import { useDeleteSavedCourse } from "./useDeleteSavedCourse";

/** 카드 하나를 그릴 값(카드 내용 + 모션). */
export interface SavedListCard extends SavedCourseCardViewModel {
  /** 체크포인트 원이 찍히기 시작하는 순서(70ms 단위). */
  trailStart: number;
  /** 삭제 중 움직임(접힘 · 올라옴). */
  removal?: SavedCardRemoval;
  /** 아래 카드가 올라올 거리(px). */
  removalShift: number;
}

export interface UseSavedListScreenValue {
  /** 현재 화면에 표시할 카드(삭제 성공 뒤 접히는 동안은 남아 있다가 빠진다). */
  cards: SavedListCard[];
  /** 머리 "저장한 코스 n개" — 삭제 성공 즉시 줄어든다. */
  courseCount: number;
  /** 카드 목록 요소 — 지워지는 카드 높이를 잰다. */
  listRef: RefObject<HTMLElement | null>;
  /** 확인 모달이 열린 대상 코스(없으면 모달 닫힘). */
  pendingDeleteCourse: SavedCourseCardViewModel | null;
  isDeleting: boolean;
  deleteError: Error | null;
  /** 카드의 삭제 버튼이 호출: 해당 코스의 확인 모달을 연다. */
  requestDelete: (courseId: string) => void;
  /** 모달 취소/닫기. */
  cancelDelete: () => void;
  /** 모달 확인: 실제 삭제를 실행한다. */
  confirmDelete: () => void;
}

interface Removing {
  id: string;
  shift: number;
}

/** 지워지는 카드 높이 + 카드 사이(px). 못 재면 0. */
function measureRemovalShift(list: HTMLElement | null, courseId: string): number {
  const item = list
    ? Array.from(list.children).find((child) => (child as HTMLElement).dataset.courseId === courseId)
    : undefined;
  if (!list || !item) return 0;
  const gap = Number.parseFloat(getComputedStyle(list).rowGap) || 0;
  return item.getBoundingClientRect().height + gap;
}

/**
 * `/saved` 목록 화면의 상호작용 상태를 소유한다.
 * - 목록 state(삭제 성공 시 카드가 접히는 240ms 뒤 제거, 동작 줄이기면 바로)
 * - 삭제 확인 모달의 열림/대상 선택
 * - 삭제 실행 orchestration(useDeleteSavedCourse) 연결
 * - 카드 모션 값(체크포인트 원 시작 · 접힘 · 올라옴, 시안 16)
 *
 * UI(위젯/카드/모달)는 이 훅의 값과 핸들러를 바인딩만 하며 상태를 직접 갖지 않는다.
 */
export function useSavedListScreen(
  initialCourses: SavedCourseCardViewModel[],
): UseSavedListScreenValue {
  const [courses, setCourses] = useState(initialCourses);
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [removing, setRemoving] = useState<Removing | null>(null);
  const listRef = useRef<HTMLElement | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => () => {
    if (timerRef.current) clearTimeout(timerRef.current);
  }, []);

  const removeCourse = useCallback(
    (courseId: string) => {
      const drop = () => setCourses((prev) => prev.filter((course) => course.id !== courseId));
      if (reducedMotion) {
        drop();
        return;
      }
      setRemoving({ id: courseId, shift: measureRemovalShift(listRef.current, courseId) });
      timerRef.current = setTimeout(() => {
        drop();
        setRemoving(null);
      }, SAVED_CARD_COLLAPSE_MS);
    },
    [reducedMotion],
  );

  const { deleteCourse, isPending, error, reset } = useDeleteSavedCourse({
    onSuccess: (courseId) => {
      setPendingId(null);
      removeCourse(courseId);
    },
  });

  const pendingDeleteCourse = useMemo(
    () => courses.find((course) => course.id === pendingId) ?? null,
    [courses, pendingId],
  );

  const cards = useMemo(() => {
    const removingIndex = removing ? courses.findIndex((course) => course.id === removing.id) : -1;
    return courses.map((course, index) => ({
      ...course,
      trailStart: trailStartStep(index),
      removal: savedCardRemoval(index, removingIndex),
      removalShift: removing?.shift ?? 0,
    }));
  }, [courses, removing]);

  const requestDelete = useCallback(
    (courseId: string) => {
      reset();
      setPendingId(courseId);
    },
    [reset],
  );

  const cancelDelete = useCallback(() => {
    if (isPending) return;
    reset();
    setPendingId(null);
  }, [isPending, reset]);

  const confirmDelete = useCallback(() => {
    if (!pendingId) return;
    void deleteCourse(pendingId);
  }, [pendingId, deleteCourse]);

  return {
    cards,
    courseCount: courses.length - (removing ? 1 : 0),
    listRef,
    pendingDeleteCourse,
    isDeleting: isPending,
    deleteError: error,
    requestDelete,
    cancelDelete,
    confirmDelete,
  };
}
