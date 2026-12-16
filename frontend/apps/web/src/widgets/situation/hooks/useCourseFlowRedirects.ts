"use client";

import { useEffect, useRef } from "react";

import { SITUATION_LOADING_STEP, resolveCourseFlowFallbackStep, SITUATION_RESULT_STEP, type CourseFlowSnapshotInput, type SituationFlowStep } from "@/features/situation";
import type { SituationAnswers } from "@/entities/course";
import type { PlaceCandidate } from "@/shared/api/openapi/dayro.openapi";
import type { ToastVariant } from "@dayro/ui";
import { SITUATION_FLOW_MESSAGES } from "./situation-flow-messages";
import { failureMessageFor } from "@/shared/api/network-failure";

/** 생성 실패 · 중단 안내. 단계 화면 버튼 위에 남는다(목적 issue #341 · 코스 요청 만료는 시간 단계). */
export interface GenerationNotice {
  message: string;
  /** 바로 다시 시도할 수 있는 실패인지. true 면 버튼 문구를 다시 시도로 바꾼다. */
  retryable: boolean;
  /** 안내가 속한 단계 화면. 다른 화면에는 보이지 않는다. */
  rev: string | null;
}

export interface UseCourseFlowRedirectsOptions {
  step: SituationFlowStep;
  rev?: string;
  /** 현재 화면 스냅샷 복원 완료 여부. */
  restoreReady: boolean;
  /** 복원 불가 시 신뢰할 수 있는 조건. 복원 불가가 아니면 null. */
  fallbackAnswers: SituationAnswers | null;
  /** 현재 조건(생성 실패 시 purpose 로 되돌릴 때 사용). */
  answers: SituationAnswers;
  /** loading 스냅샷의 operation id. */
  operationId?: string;
  /** loading 스냅샷의 operation 종류(최초 생성·재추천). */
  operationKind?: "initial" | "retry";
  /** 재추천 대상 requestId. */
  requestId?: string;
  /** 재추천 직전 결과 화면의 후보(재추천 loading 스냅샷에 함께 기록). */
  candidates: PlaceCandidate[];
  generationFailed: boolean;
  /** 실패 원인별 안내 문구(429 등, issue #161). 없으면 기본 실패 문구. */
  generationFailureMessage?: string;
  /** 처음부터 다시 해야 하는 실패(코스 요청 만료). 시간 단계로 보낸다. */
  generationRestartRequired: boolean;
  generationInterrupted: boolean;
  /**
   * 남은 횟수로 처음 코스 만들기를 보내지 않았는데 이어 갈 마지막 결과도 없다(2026-12-13).
   * 목적 단계로 돌려보낸다(추천받기는 그곳에서 비활성).
   */
  quotaBlockedWithoutResult?: boolean;
  recordStepUrl: (input: CourseFlowSnapshotInput) => string;
  replace: (url: string) => void;
  show: (message: string, variant?: ToastVariant) => void;
  onInitialFailure: (notice: GenerationNotice) => void;
}

/** 기록한 단계 URL 의 rev(안내가 속한 화면 식별). */
export function revOf(url: string): string | null {
  return new URLSearchParams(url.split("?")[1] ?? "").get("rev");
}

/**
 * 상황입력 흐름의 자동 리다이렉트 훅 (widgets/situation).
 *
 * - 복원 불가: 자동 생성 없이 purpose(조건 완전) 또는 첫 미완료 단계로 replace.
 * - 코스 요청 만료(restart): 고른 답만 남기고 시간 단계로 replace, 안내를 남긴다(다시 시도해도 계속 실패).
 * - 최초 생성 중단·실패: 재전송하지 않고 안내를 남긴 뒤 purpose 로 replace.
 * - 남은 횟수로 요청을 안 보냈는데 이어 갈 결과가 없음: 목적 단계로 replace(2026-12-13).
 * - 재추천 중단·실패: 보던 결과 화면(같은 requestId·후보)으로 replace(issue #143).
 *   백엔드는 실패한 재추천을 차감하지 않으므로 남은 횟수도 그대로다. purpose 로 보내면 새 코스가 만들어져
 *   남은 횟수가 초기화되고 보던 후보를 잃는다.
 * 주소(step·rev)·operation 단위로 한 번만 처리한다. 스냅샷 기록 → store 갱신 → 재렌더가
 * router 전환보다 먼저 일어나 effect 가 반복되는 것을 막는다.
 */
export function useCourseFlowRedirects({
  step,
  rev,
  restoreReady,
  fallbackAnswers,
  answers,
  operationId,
  operationKind,
  requestId,
  candidates,
  generationFailed,
  generationFailureMessage,
  generationRestartRequired,
  generationInterrupted,
  quotaBlockedWithoutResult = false,
  recordStepUrl,
  replace,
  show,
  onInitialFailure,
}: UseCourseFlowRedirectsOptions): void {
  const handledRedirectKey = useRef<string | null>(null);

  // 정상 복원되면 복원 실패 처리 기록을 지워, 같은 화면 안에서 같은 주소를 다시 방문해도 다시 처리되게 한다.
  useEffect(() => {
    if (restoreReady && handledRedirectKey.current?.startsWith("fallback:")) {
      handledRedirectKey.current = null;
    }
  }, [restoreReady]);

  useEffect(() => {
    if (!fallbackAnswers) {
      return;
    }
    const key = `fallback:${step}:${rev ?? ""}`;
    if (handledRedirectKey.current === key) {
      return;
    }
    handledRedirectKey.current = key;
    replace(
      recordStepUrl({
        step: resolveCourseFlowFallbackStep(fallbackAnswers),
        answers: fallbackAnswers,
        candidates: [],
        selectedPlaces: [],
      }),
    );
  }, [fallbackAnswers, recordStepUrl, replace, rev, step]);

  useEffect(() => {
    if (!quotaBlockedWithoutResult || step !== SITUATION_LOADING_STEP) {
      return;
    }
    const key = `quota:${operationId ?? ""}`;
    if (handledRedirectKey.current === key) {
      return;
    }
    handledRedirectKey.current = key;
    replace(recordStepUrl({ step: "purpose", answers, candidates: [], selectedPlaces: [] }));
  }, [answers, operationId, quotaBlockedWithoutResult, recordStepUrl, replace, step]);

  useEffect(() => {
    if ((!generationInterrupted && !generationFailed) || step !== SITUATION_LOADING_STEP) {
      return;
    }
    const key = `operation:${operationId ?? ""}`;
    if (handledRedirectKey.current === key) {
      return;
    }
    handledRedirectKey.current = key;

    if (generationFailed && generationRestartRequired) {
      const url = recordStepUrl({ step: "time", answers, candidates: [], selectedPlaces: [] });
      onInitialFailure({ message: SITUATION_FLOW_MESSAGES.requestExpired, retryable: false, rev: revOf(url) });
      replace(url);
      return;
    }

    if (operationKind === "retry" && requestId && candidates.length > 0) {
      show(
        generationFailed
          ? (generationFailureMessage ?? failureMessageFor(SITUATION_FLOW_MESSAGES.retryFailed))
          : SITUATION_FLOW_MESSAGES.retryInterrupted,
        "info",
      );
      replace(
        recordStepUrl({
          step: SITUATION_RESULT_STEP,
          answers,
          requestId,
          candidates,
          selectedPlaces: [],
        }),
      );
      return;
    }

    // 토스트는 금방 사라지므로 목적 단계 버튼 위에 안내를 남긴다(issue #341).
    // 서버 문구가 있는 실패(한도 · 요청 과다)는 바로 다시 시도해도 실패하므로 버튼 문구를 바꾸지 않는다.
    const url = recordStepUrl({
      step: "purpose",
      answers,
      candidates: [],
      selectedPlaces: [],
    });
    const purposeRev = revOf(url);
    onInitialFailure(
      generationFailed
        ? {
            message: generationFailureMessage ?? failureMessageFor(SITUATION_FLOW_MESSAGES.generationFailed),
            retryable: !generationFailureMessage,
            rev: purposeRev,
          }
        : { message: SITUATION_FLOW_MESSAGES.generationInterrupted, retryable: true, rev: purposeRev },
    );
    replace(url);
  }, [
    answers,
    candidates,
    generationFailed,
    generationFailureMessage,
    generationRestartRequired,
    generationInterrupted,
    operationId,
    onInitialFailure,
    operationKind,
    recordStepUrl,
    replace,
    requestId,
    show,
    step,
  ]);
}
