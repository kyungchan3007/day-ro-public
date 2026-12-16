"use client";

import { cn } from "@dayro/ui";

import { getSituationStepIndex } from "../model/flow";
import { getFirstIncompleteSituationStep } from "../model/url-state";
import type { SituationStepKey } from "../model";
import type { SituationAnswers } from "@/entities/course";
import { buildSituationChips } from "./situationChips";

export interface SituationSummaryProps {
  answers: SituationAnswers;
  /** 현재 편집 중인 스텝(자기 칩은 숨긴다). */
  currentStep?: SituationStepKey;
  /** 칩 탭 → 해당 스텝으로 되돌아가 수정. */
  onEdit: (step: SituationStepKey) => void;
  className?: string;
}

/**
 * situation-summary : 지금까지 고른 값을 칩으로 보여주는 누적 요약 바.
 * 각 칩을 탭하면 그 스텝으로 돌아가 수정한다. 표시할 값이 없으면 렌더하지 않는다.
 * 개편(D-46 시안 09 · 10): 고른 값 칩 그대로, 제목과 같이 왼쪽 정렬 · 움직임 없음.
 */
export function SituationSummary({
  answers,
  currentStep,
  onEdit,
  className,
}: SituationSummaryProps) {
  // 아직 갈 수 없는 단계의 칩은 숨긴다: 홈 바로가기로 목적만 먼저 정해진 경우(issue #332).
  const firstIncomplete = getFirstIncompleteSituationStep(answers);
  const lastReachable = firstIncomplete ? getSituationStepIndex(firstIncomplete) : Number.POSITIVE_INFINITY;
  const visible = buildSituationChips(answers).filter(
    (chip) => chip.step !== currentStep && getSituationStepIndex(chip.step) <= lastReachable,
  );
  if (visible.length === 0) return null;

  return (
    <div className={cn("flex flex-wrap gap-2", className)}>
      {visible.map(({ step, Icon, label }) => (
        <button
          key={step}
          type="button"
          onClick={() => onEdit(step)}
          aria-label={`${label} 수정`}
          className="inline-flex items-center gap-1 rounded-pill border border-border bg-surface px-2.5 py-1 text-meta leading-4 font-medium text-text-tertiary transition-colors hover:bg-surface-subtle"
        >
          <Icon size={13} />
          {label}
        </button>
      ))}
    </div>
  );
}
