import type { ComponentType } from "react";

import type { IconProps } from "@dayro/ui";

import type { SituationAnswers } from "@/entities/course";
import { situationStatic } from "@/shared/static/situation";

import { buildSituationChips } from "../situationChips";

export interface LoadingChip {
  key: string;
  /** 장소 수 칩은 아이콘 없이 글자만(시안 12). */
  Icon: ComponentType<IconProps> | null;
  label: string;
}

/**
 * 만드는 중 화면 고른 조건 칩(시안 12 `.lo-tags`): 시간 · 동네 · 장소 n곳 · 목적 순.
 * 요약 바 칩(시간 · 동네 · 목적)에 장소 수를 동네 뒤에 끼운다.
 */
export function buildLoadingChips(answers: SituationAnswers): LoadingChip[] {
  const chips: LoadingChip[] = buildSituationChips(answers).map(({ step, Icon, label }) => ({
    key: step,
    Icon,
    label,
  }));
  if (answers.placeCount) {
    const { valuePrefix, unit } = situationStatic.placeCount;
    const at = chips.findIndex((chip) => chip.key === "purpose");
    chips.splice(at === -1 ? chips.length : at, 0, {
      key: "placeCount",
      Icon: null,
      label: `${valuePrefix} ${answers.placeCount}${unit}`,
    });
  }
  return chips;
}
