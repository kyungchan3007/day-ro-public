"use client";

import { cn } from "@dayro/ui";

import { PURPOSE_ICON, type PurposeChoice } from "@/entities/course";
import { Icon3dTile } from "@/shared/ui/icon3d";
import { SelectDot, motionClass } from "@/shared/ui/motion";
import { PURPOSE_CHOICES } from "../../model";
import { PURPOSE_META } from "../purposeMeta";
import styles from "./css/PurposeOptionGrid.module.css";

export interface PurposeOptionGridProps {
  value?: PurposeChoice;
  onChange: (value: PurposeChoice) => void;
  choices?: readonly PurposeChoice[];
  className?: string;
}

/**
 * purpose-option-grid : 목적 4종 2×2 카드(단일 선택, 개편 D-48 시안 10).
 * 왼쪽 위 3D 아이콘 칸 · 오른쪽 위 선택 원 · 왼쪽 아래 글자. 고르면 아이콘이 한 번 뛰고 점이 찍힌다(모션 규칙 D).
 */
export function PurposeOptionGrid({
  value,
  onChange,
  choices = PURPOSE_CHOICES,
  className,
}: PurposeOptionGridProps) {
  return (
    <div role="radiogroup" aria-label="만남 목적 선택" className={cn(styles.grid, className)}>
      {choices.map((choice) => {
        const active = value === choice;
        return (
          <button
            key={choice}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(choice)}
            className={cn(styles.option, motionClass.pressable)}
          >
            <Icon3dTile
              name={PURPOSE_ICON[choice]}
              className={styles.icon}
              iconSize={28}
              iconClassName={motionClass.hop}
            />
            <SelectDot checked={active} className={styles.dot} />
            <span className={styles.label}>{PURPOSE_META[choice].label}</span>
          </button>
        );
      })}
    </div>
  );
}
