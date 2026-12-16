import type { PurposeChoice, SituationAnswers } from "@/entities/course";
import { situationStatic } from "@/shared/static/situation";

import { PURPOSE_CHOICES, formatTimeRangeLine } from "../../model";
import { PURPOSE_META } from "../purposeMeta";

export interface ConditionRow {
  key: "time" | "region" | "placeCount";
  label: string;
  value: string;
}

const copy = situationStatic.conditions;

/**
 * 3단계 고른 조건 상자의 시간 · 지역 · 장소 수 줄(시안 10, D-49).
 * 값이 없는 줄은 뺀다. 목적 줄은 고를 때마다 글자가 바뀌어 상자가 따로 그린다.
 */
export function buildConditionRows(answers: SituationAnswers): ConditionRow[] {
  const rows: ConditionRow[] = [];
  if (answers.time) {
    rows.push({ key: "time", label: copy.labels.time, value: formatTimeRangeLine(answers.time) });
  }
  if (answers.region) {
    const { categoryLabel, label } = answers.region;
    rows.push({
      key: "region",
      label: copy.labels.region,
      value: categoryLabel ? `${categoryLabel} ${label}` : label,
    });
  }
  if (answers.placeCount) {
    rows.push({
      key: "placeCount",
      label: copy.labels.placeCount,
      value: `${answers.placeCount}${situationStatic.placeCount.unit}`,
    });
  }
  return rows;
}

/** 목적 줄에 겹쳐 둘 글자(고른 값만 보이고 바뀔 때 위로 넘어간다, 모션 규칙 B). */
export const PURPOSE_SWAP_ITEMS: readonly { key: PurposeChoice; content: string }[] = PURPOSE_CHOICES.map(
  (choice) => ({ key: choice, content: PURPOSE_META[choice].label }),
);
