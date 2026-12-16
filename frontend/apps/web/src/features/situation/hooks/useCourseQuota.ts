"use client";

import { useCallback, useEffect, useMemo, useSyncExternalStore } from "react";

import type { PlaceCandidate } from "@/shared/api/openapi/dayro.openapi";
import {
  nextCourseQuotaChangeAt,
  recordCourseQuotaSelection,
  resolveCourseQuotaView,
  selectedLastResultPlaces,
  type CourseQuotaView,
} from "../model/quota/course-quota";
import { setCourseFlowRemainingRetries, type CourseFlowSnapshotInput } from "../model/course-flow";
import { SITUATION_RESULT_STEP } from "../model/flow";
import {
  getCourseQuotaSnapshot,
  getCourseQuotaState,
  getServerCourseQuotaSnapshot,
  refreshCourseQuotaClock,
  subscribeCourseQuotaState,
  updateCourseQuotaState,
} from "../lib/course-quota-storage";
import { updateCourseFlowState } from "../lib/course-flow-storage";

export interface UseCourseQuotaResult extends CourseQuotaView {
  /**
   * 마지막 결과로 이어 갈 결과 화면 스냅샷을 만든다. 결과 화면이 보일 다른 코스 보기 남은 횟수도 저장값으로 맞춘다.
   * @returns 마지막 결과가 없으면 null.
   */
  takeLastResultSnapshot: () => CourseFlowSnapshotInput | null;
  /** 결과 화면에서 고른 카드를 마지막 결과에 남긴다(같은 추천 · 같은 후보일 때만). */
  saveSelection: (requestId: string, candidates: readonly PlaceCandidate[], selected: readonly PlaceCandidate[]) => void;
}

/**
 * 코스 만들기 · 다른 코스 보기 남은 횟수와 추천받기 판정 (features/situation, 2026-12-13).
 * 서버 렌더 · hydration 중에는 저장값을 읽지 않아 한도(3회 · open)로 보인다.
 * 기준 시각은 저장값이 바뀔 때 · 다른 탭이 바꿀 때 · 화면으로 돌아올 때 · 창(24시간)이 끝날 때 새로 잡는다(Codex F-01).
 * 마지막 결과로 이어 가는 순간에는 저장소 최신 값 · 지금 시각으로 다시 따진다.
 */
export function useCourseQuota(): UseCourseQuotaResult {
  const { state, now } = useSyncExternalStore(
    subscribeCourseQuotaState,
    getCourseQuotaSnapshot,
    getServerCourseQuotaSnapshot,
  );
  const view = useMemo(() => resolveCourseQuotaView(state, now), [state, now]);
  const nextChangeAt = useMemo(() => nextCourseQuotaChangeAt(state, now), [state, now]);

  // 화면이 열린 채 창이 끝나면 그때 다시 따진다(막힌 추천받기가 풀리고, 만료된 결과로는 이어 가지 않는다).
  useEffect(() => {
    if (nextChangeAt == null) {
      return;
    }
    // 지금 시각 기준(이미 지난 경계면 바로).
    const timer = setTimeout(refreshCourseQuotaClock, Math.max(nextChangeAt - Date.now(), 0));
    return () => clearTimeout(timer);
  }, [nextChangeAt]);

  const takeLastResultSnapshot = useCallback((): CourseFlowSnapshotInput | null => {
    const fresh = resolveCourseQuotaView(getCourseQuotaState(), Date.now());
    const last = fresh.lastResult;
    if (!last) {
      return null;
    }
    updateCourseFlowState((flow) => setCourseFlowRemainingRetries(flow, last.requestId, fresh.retries));
    return {
      step: SITUATION_RESULT_STEP,
      answers: last.answers,
      requestId: last.requestId,
      candidates: last.candidates,
      selectedPlaces: selectedLastResultPlaces(last),
    };
  }, []);

  const saveSelection = useCallback(
    (requestId: string, candidates: readonly PlaceCandidate[], selected: readonly PlaceCandidate[]) => {
      updateCourseQuotaState((current) => recordCourseQuotaSelection(current, requestId, candidates, selected));
    },
    [],
  );

  return { ...view, takeLastResultSnapshot, saveSelection };
}
