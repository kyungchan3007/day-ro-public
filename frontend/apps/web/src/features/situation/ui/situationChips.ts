import type { ComponentType } from "react";

import { ClockIcon, PinIcon, type IconProps } from "@dayro/ui";

import { durationMinutes, formatDuration } from "../model";
import type { SituationStepKey } from "../model";
import type { SituationAnswers } from "@/entities/course";
import { PURPOSE_META } from "./purposeMeta";

export interface SituationChip {
  step: SituationStepKey;
  Icon: ComponentType<IconProps>;
  label: string;
}

/**
 * 수집된 answers 를 요약 칩(step·아이콘·라벨) 목록으로 변환한다.
 * 요약 바(SituationSummary)와 만드는 중 조건 칩(SituationLoadingChips)이 공유한다.
 */
export function buildSituationChips(answers: SituationAnswers): SituationChip[] {
  const chips: SituationChip[] = [];

  if (answers.time) {
    chips.push({
      step: "time",
      Icon: ClockIcon,
      label: formatDuration(durationMinutes(answers.time)),
    });
  }

  if (answers.region) {
    chips.push({ step: "region", Icon: PinIcon, label: answers.region.label });
  }

  if (answers.purpose) {
    chips.push({
      step: "purpose",
      Icon: PURPOSE_META[answers.purpose].Icon,
      label: PURPOSE_META[answers.purpose].label,
    });
  }

  return chips;
}
