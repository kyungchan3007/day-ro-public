import type { SituationAnswers } from "@/entities/course";

export const SITUATION_STEPS = [
  { key: "time", nextLabel: "다음은 어디서 만날까요?" },
  { key: "region", nextLabel: "다음은 어떤 만남인가요?" },
  { key: "purpose", nextLabel: "추천받기!" },
] as const;

export type SituationStepKey = (typeof SITUATION_STEPS)[number]["key"];
/** 위저드 스텝(time/region/purpose) + 후속 화면(gate/loading/result/course). */
export type SituationFlowStep =
  | SituationStepKey
  | "gate"
  | "loading"
  | "result"
  | "course";

/**
 * 목적 다음 · 로딩 전 확인 단계(2026-12-05): 로그인 확인 → (기존 회원) 생년월일 → 로딩.
 * 들어올 때마다 세션을 다시 확인하므로 로그인에서 돌아와도 · 새로고침해도 같은 판단을 한다. 진행바에는 넣지 않는다.
 */
export const SITUATION_GATE_STEP: SituationFlowStep = "gate";
export const SITUATION_LOADING_STEP: SituationFlowStep = "loading";
/** 코스 후보 결과(장소 선택) 화면. 진행바 카운트에는 포함하지 않는다. */
export const SITUATION_RESULT_STEP: SituationFlowStep = "result";
/** 선택 완료 후 확정 코스(지도 + 경로) 화면. 진행바 카운트에는 포함하지 않는다. */
export const SITUATION_COURSE_STEP: SituationFlowStep = "course";
export const TOTAL_SITUATION_STEPS = SITUATION_STEPS.length;

export function resolveSituationStep(
  rawStep: string | null | undefined,
): SituationFlowStep {
  if (rawStep === SITUATION_GATE_STEP) {
    return SITUATION_GATE_STEP;
  }
  if (rawStep === SITUATION_LOADING_STEP) {
    return SITUATION_LOADING_STEP;
  }
  if (rawStep === SITUATION_RESULT_STEP) {
    return SITUATION_RESULT_STEP;
  }
  if (rawStep === SITUATION_COURSE_STEP) {
    return SITUATION_COURSE_STEP;
  }

  return (
    SITUATION_STEPS.find((step) => step.key === rawStep)?.key ??
    SITUATION_STEPS[0].key
  );
}

/** 위저드 입력 스텝(time/region/purpose)인지. 후속 화면(loading/result/course)이면 false (issue #229). */
export function isSituationStepKey(step: SituationFlowStep): step is SituationStepKey {
  return SITUATION_STEPS.some((item) => item.key === step);
}

export function getSituationStepIndex(step: SituationStepKey): number {
  return SITUATION_STEPS.findIndex((item) => item.key === step);
}

export function getSituationNextLabel(step: SituationStepKey): string {
  return SITUATION_STEPS[getSituationStepIndex(step)].nextLabel;
}

export function getPreviousSituationStep(step: SituationStepKey): SituationStepKey | null {
  const index = getSituationStepIndex(step);
  return index > 0 ? SITUATION_STEPS[index - 1].key : null;
}

export function getNextSituationStep(step: SituationStepKey): SituationStepKey | null {
  const index = getSituationStepIndex(step);
  return index < SITUATION_STEPS.length - 1 ? SITUATION_STEPS[index + 1].key : null;
}

export function patchSituationAnswers(
  prev: SituationAnswers,
  patch: Partial<SituationAnswers>,
): SituationAnswers {
  return { ...prev, ...patch };
}
