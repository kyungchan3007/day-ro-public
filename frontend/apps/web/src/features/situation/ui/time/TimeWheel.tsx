"use client";

import { cn } from "@dayro/ui";

import { HOURS, MERIDIEMS, MINUTES, pad2 } from "../../model";
import type { Time } from "@/entities/course";
import { WheelColumn } from "./WheelColumn";

export interface TimeWheelProps {
  value: Time;
  onChange: (value: Time) => void;
  className?: string;
}

/**
 * time-wheel : 오전오후 / 시 / 분 3컬럼 드럼 피커.
 * 가운데 선택 행을 먹색 테두리 흰 줄로 강조한다(WHEEL_ITEM_HEIGHT 와 정렬, D-44 시안 08).
 * 선택 줄은 색 전환만 — 튕김 없음(모션 규칙 D "같은 규칙").
 */
export function TimeWheel({ value, onChange, className }: TimeWheelProps) {
  return (
    <div
      className={cn(
        "relative rounded-2xl bg-surface-subtle px-4 py-2",
        className,
      )}
    >
      {/* 선택 하이라이트(가운데 행) */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-4 top-1/2 z-0 h-10 -translate-y-1/2 rounded-xl border-[1.5px] border-text-strong bg-surface"
      />

      <div className="relative z-10 grid grid-cols-3">
        <WheelColumn
          ariaLabel="오전 오후"
          items={MERIDIEMS}
          value={value.meridiem}
          onChange={(meridiem) => onChange({ ...value, meridiem })}
        />
        <WheelColumn
          ariaLabel="시"
          items={HOURS}
          value={value.hour}
          onChange={(hour) => onChange({ ...value, hour })}
        />
        <WheelColumn
          ariaLabel="분"
          items={MINUTES}
          value={value.minute}
          onChange={(minute) => onChange({ ...value, minute })}
          format={pad2}
        />
      </div>
    </div>
  );
}
