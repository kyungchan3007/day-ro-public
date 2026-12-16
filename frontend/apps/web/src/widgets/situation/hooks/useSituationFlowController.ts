"use client";

import { trackEvent } from "@/shared/analytics";

import { useState } from "react";
import { useSearchParams } from "next/navigation";

import { useChosungQuiz } from "@/features/loading-quiz";
import { useToast } from "@dayro/ui";
import {
  COURSE_RETRY_LIMIT,
  createCourseFlowOperationId,
  getNextSituationStep,
  getPreviousSituationStep,
  getSituationNextLabel,
  getSituationStepIndex,
  isRetryExhausted,
  isSituationStepKey,
  useCourseFlowLoginHandoff,
  useCourseFlowSnapshot,
  useCourseEntryPreset,
  useCourseGeneration,
  useCourseQuota,
  SITUATION_LOADING_STEP,
  SITUATION_COURSE_STEP,
  SITUATION_RESULT_STEP,
  SITUATION_STEPS,
  TOTAL_SITUATION_STEPS,
  type PopularRegionKeyword,
  type RegionGroup,
  type SituationFlowStep,
  type SituationStepKey,
} from "@/features/situation";
import type { PurposeChoice, SituationAnswers, SituationRegionValue, TimeRange } from "@/entities/course";
import type { PlaceCandidate } from "@/shared/api/openapi/dayro.openapi";
import { situationStatic } from "@/shared/static/situation";
import { SITUATION_FLOW_MESSAGES } from "./situation-flow-messages";
import { useCourseFlowNavigation } from "./useCourseFlowNavigation";
import { revOf, useCourseFlowRedirects, type GenerationNotice } from "./useCourseFlowRedirects";
import { useRetryExhaustedNotice } from "./useRetryExhaustedNotice";
import { useSituationStepGuideVisibility } from "./useSituationStepGuideVisibility";
import { ROUTES } from "@/shared/config/routes";

const EMPTY_ANSWERS: SituationAnswers = {};
const EMPTY_PLACES: PlaceCandidate[] = [];

export interface UseSituationFlowControllerOptions {
  step: SituationFlowStep;
  /** 주소의 화면 상태 스냅샷 키. 조건·후보는 흐름 상태에서 복원한다. */
  rev?: string;
  /** 지역 목록 · 인기 동네 — 홈 많이 찾는 동네 바로가기를 지역 값으로 바꿀 때 쓴다. */
  regionGroups: readonly RegionGroup[];
  popularRegionKeywords: readonly PopularRegionKeyword[];
}

/**
 * 상황입력 위저드 컨트롤러 (widgets/situation).
 *
 * 책임 경계(issue #129, #133):
 *   - 주소의 step·rev 로 흐름 상태 스냅샷을 복원해 화면 분기(kind)와 단계별 액션을 조합한다.
 *   - 화면 이동(스냅샷 기록 + `?step=&rev=`)은 useCourseFlowNavigation 이 맡는다.
 *   - 복원 불가·생성 실패 리다이렉트는 useCourseFlowRedirects, 소진 안내는 useRetryExhaustedNotice 가 맡는다.
 *   - 생성·재추천은 loading 스냅샷의 operation 으로만 시작한다(조회·복원은 생성하지 않음).
 *
 * @returns kind 로 분기되는 뷰 상태(restoring | step | loading | result | course).
 */
export function useSituationFlowController({
  step,
  rev,
  regionGroups,
  popularRegionKeywords,
}: UseSituationFlowControllerOptions) {
  const searchParams = useSearchParams();
  const quiz = useChosungQuiz();
  const { display: toast, show } = useToast();
  const [generationNotice, setGenerationNotice] = useState<GenerationNotice | null>(null);
  // 한도 시트에서 "다른 코스도 볼래"로 연 결과 화면 rev — 그 화면에서만 "남은 n회" 화살표를 보인다(시안 29).
  const [retryCueRev, setRetryCueRev] = useState<string | null>(null);
  const quota = useCourseQuota();
  const stepGuideVisible = useSituationStepGuideVisibility({
    step,
    hasExplicitStep: searchParams.has("step"),
  });
  const restore = useCourseFlowSnapshot(step, rev);
  const snapshot = restore.status === "ready" ? restore.snapshot : null;
  const answers = snapshot?.answers ?? EMPTY_ANSWERS;
  const candidates = snapshot?.candidates ?? EMPTY_PLACES;
  const selectedPlaces = snapshot?.selectedPlaces ?? EMPTY_PLACES;
  const requestId = snapshot?.requestId;
  const remainingRetries =
    restore.status === "ready" && requestId != null ? restore.retries[requestId] : undefined;

  /**
   * 로딩 화면에서 loading 스냅샷의 operation(최초 생성 또는 재추천)을 수행한다.
   * 복원이 끝난 loading 화면에서만 활성화한다.
   */
  const generation = useCourseGeneration({
    answers,
    active: restore.status === "ready" && step === SITUATION_LOADING_STEP,
    operation: snapshot?.operation,
    // 오늘 코스 만들기가 끝났으면 처음 만들기 요청을 보내지 않는다(2026-12-13, 시안 29).
    quotaBlocked: snapshot?.operation?.kind === "initial" && quota.gate !== "open",
  });
  // 코스 만들기 끝 · 다른 코스 보기 남음: 만드는 중 화면 위로 시트(요청 안 보냄 또는 서버 한도 거절).
  const limitSheetOpen =
    step === SITUATION_LOADING_STEP &&
    quota.gate === "limit" &&
    (generation.quotaBlocked || generation.generateLimitExceeded);
  const loadingReady = generation.phase === "ready";
  const { router, recordStepUrl, goStep } = useCourseFlowNavigation({ rev, answers });

  useCourseFlowRedirects({
    step,
    rev,
    restoreReady: restore.status === "ready",
    fallbackAnswers: restore.status === "missing" ? restore.fallbackAnswers : null,
    answers,
    operationId: snapshot?.operation?.id,
    operationKind: snapshot?.operation?.kind,
    requestId,
    candidates,
    // 시트로 안내하는 한도 거절은 목적 단계로 돌려보내지 않는다.
    generationFailed: generation.phase === "error" && !limitSheetOpen,
    generationFailureMessage: generation.failureMessage,
    generationRestartRequired: generation.restartRequired,
    generationInterrupted: generation.interrupted,
    quotaBlockedWithoutResult: generation.quotaBlocked && quota.gate !== "limit",
    recordStepUrl,
    replace: router.replace,
    show,
    onInitialFailure: setGenerationNotice,
  });
  useRetryExhaustedNotice({ step, remainingRetries, show });
  // 홈 바로가기(목적 · 많이 찾는 동네): 첫 진입에서 값을 스냅샷에 넣어 둔다.
  // 해당 단계에서 선택된 채로 보이고 바꿀 수 있다(issue #332).
  useCourseEntryPreset(
    !rev && step === SITUATION_STEPS[0].key,
    { groups: regionGroups, popularKeywords: popularRegionKeywords },
    (preset) => {
      router.replace(
        recordStepUrl({ step: SITUATION_STEPS[0].key, answers: { ...preset }, candidates: [], selectedPlaces: [] }),
      );
    },
  );

  /**
   * 메뉴 로그인 직전: 로그인이 새 탭으로 돌아와도 이 화면(단계 · 입력값)을 복원하도록
   * 현재 rev 스냅샷을 맡긴다(QA #21, issue #181 · 규칙은 situation 공개 훅, issue #192).
   */
  const stashFlowForLogin = useCourseFlowLoginHandoff(rev);
  const handleBeforeLogin = () => {
    stashFlowForLogin();
  };

  if (restore.status !== "ready") {
    return { kind: "restoring" as const, toast, handleBeforeLogin };
  }

  if (step === SITUATION_LOADING_STEP) {
    return {
      kind: "loading" as const,
      answers,
      // 로딩 준비 완료 여부와 결과 이동 핸들러(CTA용).
      ready: loadingReady,
      onViewCourse: () => {
        const response = generation.result;
        if (!response) {
          return;
        }
        router.replace(
          recordStepUrl({
            step: SITUATION_RESULT_STEP,
            answers,
            requestId: response.data.requestId,
            candidates: response.data.places,
            selectedPlaces: [],
          }),
        );
      },
      quiz,
      // 나가도 이미 보낸 요청은 취소되지 않는다. 뒤로가기로 대기 화면에 돌아오지 않게 replace 한다(issue #341).
      // 오늘 코스 만들기 끝 → 마지막 결과로 이어 가기 시트(시안 29-02).
      limitSheet: {
        open: limitSheetOpen,
        remainingRetries: quota.retries,
        onContinue: () => {
          const input = quota.takeLastResultSnapshot();
          if (!input) {
            router.replace(ROUTES.home);
            return;
          }
          const url = recordStepUrl(input);
          setRetryCueRev(revOf(url));
          router.replace(url);
        },
        onStop: () => router.replace(ROUTES.home),
      },
      exitLabel:
        snapshot?.operation?.kind === "retry"
          ? situationStatic.loading.exitToResultLabel
          : situationStatic.loading.exitToPurposeLabel,
      onExit: () => {
        const toResult = snapshot?.operation?.kind === "retry" && requestId && candidates.length > 0;
        router.replace(
          recordStepUrl(
            toResult
              ? { step: SITUATION_RESULT_STEP, answers, requestId, candidates, selectedPlaces: [] }
              : { step: "purpose", answers, candidates: [], selectedPlaces: [] },
          ),
        );
      },
    };
  }

  if (step === SITUATION_RESULT_STEP) {
    // 잔여 횟수가 0 이하면 재추천 대신 안내만 한다(기준은 model retry-policy, issue #229).
    const retryExhausted = isRetryExhausted(remainingRetries);

    return {
      kind: "result" as const,
      answers,
      candidates,
      requestId,
      remainingRetries,
      retryExhausted,
      // 마지막 결과로 돌아오면 고르던 카드를 그대로 보인다(시안 29 확정).
      initialSelected: selectedPlaces,
      retryCountCue: retryCueRev != null && retryCueRev === rev,
      // 고르는 카드는 마지막 결과에 남겨 탭을 닫았다 와도 유지한다(같은 추천 · 같은 후보일 때만).
      handleSelectionChange: (places: PlaceCandidate[]) => {
        if (requestId) {
          quota.saveSelection(requestId, candidates, places);
        }
      },
      toast,
      handleBeforeLogin,
      // 결과 화면 뒤로가기 → 목적 스텝으로 돌아가 다시 추천받게 한다.
      handleBack: () => goStep("purpose"),
      // 한도 소진 시 재추천하지 않고 안내 토스트만 띄운다.
      handleReroll: () => {
        if (retryExhausted) {
          trackEvent("course_retry_limit_reached", { retry_limit: COURSE_RETRY_LIMIT });
          show(SITUATION_FLOW_MESSAGES.retryExhausted, "info");
          return;
        }

        // 재추천이 실패하면 이 후보로 결과 화면을 되돌릴 수 있게 loading 스냅샷에 함께 기록한다(issue #143).
        goStep(SITUATION_LOADING_STEP, answers, {
          requestId,
          candidates,
          operation: { id: createCourseFlowOperationId(), kind: "retry", requestId },
        });
      },
      // 선택완료 → 확정 코스(지도) 화면. 선택·후보는 흐름 상태 스냅샷에 담는다.
      handleComplete: (places: PlaceCandidate[]) =>
        goStep(SITUATION_COURSE_STEP, answers, {
          requestId,
          candidates,
          selectedPlaces: places,
        }),
    };
  }

  if (step === SITUATION_COURSE_STEP) {
    return {
      kind: "course" as const,
      answers,
      selectedPlaces,
      handleBeforeLogin,
      candidates,
      requestId,
      // 코스 화면 뒤로가기 → 결과(선택) 화면으로 돌아간다.
      handleBack: () =>
        goStep(SITUATION_RESULT_STEP, answers, {
          requestId,
          candidates,
        }),
    };
  }

  // 여기까지 오면 입력 스텝만 남는다. 단언 대신 가드로 좁히고, 닿지 않는 분기는 첫 스텝으로 둔다(issue #229).
  const activeStep: SituationStepKey = isSituationStepKey(step) ? step : SITUATION_STEPS[0].key;
  const stepIndex = getSituationStepIndex(activeStep);
  const previousStep = getPreviousSituationStep(activeStep);
  const nextStep = getNextSituationStep(activeStep);

  const handleBack = () => {
    if (previousStep) {
      goStep(previousStep);
      return;
    }

    router.push(ROUTES.home);
  };

  /** 시간 + 장소 수(issue #247)를 함께 저장하고 다음 스텝으로. 장소 수는 아직 요청에는 보내지 않는다. */
  const setTime = (time: TimeRange, placeCount: number) => {
    if (nextStep) {
      goStep(nextStep, { ...answers, time, placeCount });
    }
  };

  const setRegion = (region: SituationRegionValue) => {
    if (nextStep) {
      goStep(nextStep, { ...answers, region });
    }
  };

  /**
   * 목적 선택 → 바로 코스 생성(로딩). 로그인 · 생년월일은 묻지 않는다 — 비회원도 만들고,
   * 주류 업종 제외는 백엔드가 회원 출생연도로 판단한다(2026-12-10, 생년월일은 홈 진입 시트에서 받음).
   */
  const setPurpose = (purpose: PurposeChoice) => {
    // 둘 다 끝났거나 이어 갈 결과가 없으면 추천받기는 비활성이다(시안 29-03).
    if (quota.gate === "blocked") {
      return;
    }
    setGenerationNotice(null);
    goStep(SITUATION_LOADING_STEP, { ...answers, purpose }, {
      operation: { id: createCourseFlowOperationId(), kind: "initial" },
    });
  };

  /** 요약 칩에서 특정 스텝으로 되돌아가 수정. */
  const editStep = (step: SituationStepKey) => goStep(step);

  return {
    kind: "step" as const,
    currentStep: activeStep,
    stepGuideVisible,
    stepNumber: stepIndex + 1,
    totalSteps: TOTAL_SITUATION_STEPS,
    nextLabel: getSituationNextLabel(activeStep),
    // 추천받기 위 "오늘 코스 만들기 남은 n회"(시안 29-01) · blocked 면 추천받기 비활성(29-03).
    generateQuota: { remaining: quota.generations, blocked: quota.gate === "blocked" },
    answers,
    // 실패한 그 화면에서만 보인다. 브라우저 뒤로가기로 다른 화면에 가면 rev 가 달라져 사라진다.
    generationNotice: generationNotice?.rev === rev ? generationNotice : null,
    toast,
    handleBeforeLogin,
    handleBack,
    editStep,
    setTime,
    setRegion,
    setPurpose,
  };
}
