"use client";

import { useCallback, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";

import { buildCourseRouteUrl, recordCourseFlowSnapshot, type CourseFlowSnapshotInput, type SituationFlowStep } from "@/features/situation";
import type { SituationAnswers } from "@/entities/course";
import { useActionHold } from "@/shared/lib/useActionHold";

/**
 * 이동이 취소돼 rev 가 그대로면(같은 화면에 머묾) 이 시간 뒤 잠금을 푼다 — 버튼이 영영 안 눌리는 걸 막는 안전장치.
 * 보통 이동은 이보다 훨씬 빨리 끝나 rev 변경으로 먼저 풀린다.
 */
const NAVIGATION_HOLD_FALLBACK_MS = 5000;

/**
 * 상황입력 흐름의 화면 이동 훅 (widgets/situation).
 *
 * 다음 화면의 불변 스냅샷을 흐름 상태에 기록하고 `?step=&rev=` 주소를 만든다(issue #129).
 * 현재 rev 는 정리 대상에서 보호해 뒤로가기로 돌아올 수 있게 한다.
 * goStep 은 다음 화면이 뜰 때(rev 가 바뀔 때)까지 잠가 연타로 스냅샷 · 기록이 여러 번 쌓이지 않게 한다
 * (추천받기 · 다시 추천 · 다음 · 선택완료, 2026-12-16).
 *
 * @param rev 현재 화면의 스냅샷 키.
 * @param answers 현재 화면의 조건(goStep 기본값).
 */
export function useCourseFlowNavigation({
  rev,
  answers,
}: {
  rev?: string;
  answers: SituationAnswers;
}) {
  const router = useRouter();
  const { run: runHeld, release } = useActionHold();
  const fallbackTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // 다음 화면으로 넘어왔거나(새 rev) 뒤로가기로 돌아오면 이동 잠금을 푼다.
  useEffect(() => {
    release();
    return () => {
      if (fallbackTimer.current) clearTimeout(fallbackTimer.current);
      fallbackTimer.current = null;
    };
  }, [rev, release]);

  /** 다음 화면 스냅샷을 기록하고 이동할 주소를 돌려준다(이동은 호출부가 push/replace 선택). */
  const recordStepUrl = useCallback(
    (input: CourseFlowSnapshotInput) => {
      const nextRev = recordCourseFlowSnapshot(input, rev ? [rev] : []);
      return buildCourseRouteUrl({ step: input.step, rev: nextRev });
    },
    [rev],
  );

  /** 다음 화면 스냅샷을 기록하고 히스토리에 추가(push)한다. 후보·선택은 기본 비움. 이동 중 다시 부르면 무시한다. */
  const goStep = useCallback(
    (
      nextStep: SituationFlowStep,
      nextAnswers: SituationAnswers = answers,
      extra: Partial<Omit<CourseFlowSnapshotInput, "step" | "answers">> = {},
    ) => {
      // 잠겨 있으면 스냅샷도 기록하지 않는다(연타한 만큼 요청 operation 이 생기지 않게).
      void runHeld(
        () =>
          router.push(
            recordStepUrl({
              step: nextStep,
              answers: nextAnswers,
              candidates: [],
              selectedPlaces: [],
              ...extra,
            }),
          ),
        { keepHeld: true },
      ).then((result) => {
        if (result.status !== "done") return;
        if (fallbackTimer.current) clearTimeout(fallbackTimer.current);
        fallbackTimer.current = setTimeout(release, NAVIGATION_HOLD_FALLBACK_MS);
      });
    },
    [answers, recordStepUrl, router, runHeld, release],
  );

  return { router, recordStepUrl, goStep };
}
