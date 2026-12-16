"use client";

import { cn } from "@dayro/ui";
import { situationStatic } from "@/shared/static/situation";

import { formatClock } from "../../model";
import type { TimeField } from "../../model";
import type { TimeRange } from "@/entities/course";
import styles from "./css/TimeRangeField.module.css";

export interface TimeRangeFieldProps {
  range: TimeRange;
  /** 현재 편집 중인 필드(보라 테두리). */
  activeField: TimeField;
  onSelectField: (field: TimeField) => void;
  /** 종료가 다음날이면 종료 필드에 "익일" 표시. */
  overnight?: boolean;
  className?: string;
}

const FIELDS: readonly TimeField[] = ["start", "end"] as const;
const labels = situationStatic.time.fieldLabel;

/**
 * time-range-field : 시작 · 종료 두 시각 칸 (D-44 · 시안 08).
 * 누른 칸이 휠 피커의 편집 대상이 되고 보라 테두리로 표시된다. 시각 숫자는 굴리지 않는다.
 */
export function TimeRangeField({
  range,
  activeField,
  onSelectField,
  overnight = false,
  className,
}: TimeRangeFieldProps) {
  return (
    <div role="radiogroup" aria-label="시간 입력 필드 선택" className={cn(styles.fields, className)}>
      {FIELDS.map((field) => {
        const time = range[field];
        return (
          <button
            key={field}
            type="button"
            onClick={() => onSelectField(field)}
            role="radio"
            aria-checked={field === activeField}
            className={cn(styles.field, "focus-ring")}
          >
            <span className={styles.label}>
              {labels[field]}
              {field === "end" && overnight && (
                <span className="rounded bg-primary/10 px-1 py-px text-micro font-semibold leading-none text-primary">
                  익일
                </span>
              )}
            </span>
            <span className={styles.time}>
              <span className={styles.meridiem}>{time.meridiem}</span>
              <span className={styles.clock}>{formatClock(time)}</span>
            </span>
          </button>
        );
      })}
    </div>
  );
}
