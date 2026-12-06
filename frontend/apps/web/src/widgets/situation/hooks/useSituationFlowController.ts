"use client";

import { trackEvent } from "@/shared/analytics";

import { useState } from "react";
import { useSearchParams } from "next/navigation";

import { useChosungQuiz } from "@/features/loading-quiz";
import { buildCourseLoginPath, buildUnder14BlockPath } from "@/features/auth";
import { useToast } from "@dayro/ui";
import { COURSE_RETRY_LIMIT, createCourseFlowOperationId, getNextSituationStep, getPreviousSituationStep, getSituationNextLabel, getSituationStepIndex, isRetryExhausted, isSituationStepKey, SITUATION_GATE_STEP, useCourseFlowLoginHandoff, useCourseFlowSnapshot, useCourseEntryPreset, useCourseGeneration, SITUATION_LOADING_STEP, SITUATION_COURSE_STEP, SITUATION_RESULT_STEP, SITUATION_STEPS, TOTAL_SITUATION_STEPS, type PopularRegionKeyword, type RegionGroup, type SituationFlowStep, type SituationStepKey } from "@/features/situation";
import type { PurposeChoice, SituationAnswers, SituationRegionValue, TimeRange } from "@/entities/course";
import type { PlaceCandidate } from "@/shared/api/openapi/dayro.openapi";
import { situationStatic } from "@/shared/static/situation";
import { SITUATION_FLOW_MESSAGES } from "./situation-flow-messages";
import { useCourseFlowNavigation } from "./useCourseFlowNavigation";
import { useCourseFlowRedirects, type GenerationNotice } from "./useCourseFlowRedirects";
import { useRetryExhaustedNotice } from "./useRetryExhaustedNotice";
import { useSituationStepGuideVisibility } from "./useSituationStepGuideVisibility";
import { markBirthYearSkipped } from "./course-gate";
import { useCourseGate } from "./useCourseGate";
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
  });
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
    generationFailed: generation.phase === "error",
    generationFailureMessage: generation.failureMessage,
    generationRestartRequired: generation.restartRequired,
    generationInterrupted: generation.interrupted,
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

  /** 확인 단계 → 코스 생성. 확인 단계는 기록에서 지워(replace) 로딩에서 뒤로 가면 목적 단계로 간다. */
  const startGeneration = () => {
    router.replace(
      recordStepUrl({
        step: SITUATION_LOADING_STEP,
        answers,
        candidates: [],
        selectedPlaces: [],
        operation: { id: createCourseFlowOperationId(), kind: "initial" },
      }),
    );
  };
  const backToPurpose = () => {
    router.replace(recordStepUrl({ step: "purpose", answers, candidates: [], selectedPlaces: [] }));
  };
  // 코스 생성은 로그인 필수(2026-12-05). 로그인으로 떠날 때 메뉴 로그인과 같은 인계를 써서
  // 새 탭 · 신규 가입으로 돌아와도 이 확인 단계에서 이어 간다(#169 · #181).
  const gate = useCourseGate({
    active: restore.status === "ready" && step === SITUATION_GATE_STEP,
    rev,
    onLogin: () => {
      stashFlowForLogin();
      router.replace(buildCourseLoginPath(`${window.location.pathname}${window.location.search}`));
    },
    onProceed: startGeneration,
    onFailed: () => {
      show(SITUATION_FLOW_MESSAGES.gateFailed, "info");
      backToPurpose();
    },
  });

  if (restore.status !== "ready") {
    return { kind: "restoring" as const, toast, handleBeforeLogin };
  }

  if (step === SITUATION_GATE_STEP) {
    if (gate.phase === "checking") {
      return { kind: "gate" as const, toast };
    }
    return {
      kind: "birthYear" as const,
      toast,
      onRegistered: startGeneration,
      // 가입 확인과 같은 차단 화면. "다시 선택할게요" 는 이 확인 단계로 돌아온다.
      onUnder14: () => router.replace(buildUnder14BlockPath(`${window.location.pathname}${window.location.search}`)),
      onSkip: () => {
        markBirthYearSkipped();
        startGeneration();
      },
      onBack: backToPurpose,
    };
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

  /** 목적 선택 → 확인 단계(로그인 · 생년월일). 생성은 확인 단계가 끝난 뒤 시작한다(2026-12-05). */
  const setPurpose = (purpose: PurposeChoice) => {
    setGenerationNotice(null);
    goStep(SITUATION_GATE_STEP, { ...answers, purpose });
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
