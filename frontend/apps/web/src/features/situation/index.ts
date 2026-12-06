/**
 * situation feature public API.
 * 슬라이스 외부(widgets/app)는 이 배럴을 통해서만 접근한다.
 * (WheelColumn 등 내부 구현 조각은 노출하지 않는다.)
 */
export { TimeRangeField } from "./ui/time/TimeRangeField";

export { TimeWheel } from "./ui/time/TimeWheel";

export { RegionAreaSearch } from "./ui/RegionAreaSearch";

export { PurposeOptionGrid } from "./ui/PurposeOptionGrid";

export { PlaceCountStepper } from "./ui/PlaceCountStepper";

export { SituationSummary } from "./ui/SituationSummary";

export { SituationStepGuide } from "./ui/SituationStepGuide";

export { SituationSelectionTicker } from "./ui/loading/SituationSelectionTicker";
export { SituationLoadingStatus } from "./ui/loading/SituationLoadingStatus";

export { useTimeRangeStep } from "./hooks/steps/useTimeRangeStep";
export { usePlaceCountStep } from "./hooks/steps/usePlaceCountStep";
export { useRegionStep } from "./hooks/steps/useRegionStep";
export { usePurposeStep } from "./hooks/steps/usePurposeStep";
export { useCourseGeneration } from "./hooks/useCourseGeneration";

export { COURSE_RETRY_LIMIT, isRetryExhausted } from "./model/generation/retry-policy";

// region-search 조각 · MIN_LOADING_MS · resolveGenerationPhase · CourseReadyCue/CourseFlowRestore 타입은
// 슬라이스 밖 사용처가 없어 배럴에서 뺐다(구현은 슬라이스 내부에서 계속 쓴다, issue #229).
export {
  isSituationStepKey,
  SITUATION_GATE_STEP,
  SITUATION_LOADING_STEP,
  SITUATION_RESULT_STEP,
  SITUATION_COURSE_STEP,
  SITUATION_STEPS,
  TOTAL_SITUATION_STEPS,
  getSituationStepIndex,
  getSituationNextLabel,
  getPreviousSituationStep,
  getNextSituationStep,
} from "./model/flow";

export { buildCourseRouteUrl } from "./model/url-state";
export {
  createCourseFlowOperationId,
  resolveCourseFlowFallbackStep,
} from "./model/course-flow";
export type { CourseFlowSnapshotInput } from "./model/course-flow";
export { recordCourseFlowSnapshot } from "./lib/course-flow-storage";
export { useCourseFlowLoginHandoff } from "./hooks/useCourseFlowLoginHandoff";
export { useCourseEntryPreset } from "./hooks/useCourseEntryPreset";
export { useCourseFlowSnapshot } from "./hooks/useCourseFlowSnapshot";
export { useCourseReadyCue } from "./hooks/useCourseReadyCue";
export type { PopularRegionKeyword, RegionGroup } from "./model/types";
export type { SituationFlowStep, SituationStepKey } from "./model/flow";
