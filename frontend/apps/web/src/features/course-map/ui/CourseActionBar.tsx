import type { ReactNode } from "react";

import { cn } from "@dayro/ui";
import { BottomActionBar } from "@/shared/ui";
import { motionClass } from "@/shared/ui/motion";
import styles from "./css/CourseActionBar.module.css";

export interface CourseAction {
  label: string;
  icon: ReactNode;
  onClick: () => void;
  disabled?: boolean;
}

export interface CourseActionBarProps {
  /** 왼쪽 먹색 테두리 버튼(코스 저장 · 길안내 공유). */
  secondary: CourseAction;
  /** 오른쪽 보라 버튼(경로 안내 시작 · 수정완료). 꺼지면 회색. */
  primary: CourseAction & {
    /** 바뀔 때마다 아이콘이 한 번 도장처럼 튄다(0 이면 없음) — 수정완료 체크(시안 17). */
    iconStampKey?: number;
  };
  /** 버튼 위 가운데 안내 한 줄(시안 17 "순서를 바꾸면 수정완료를 누를 수 있어요"). */
  hint?: string;
}

/**
 * 코스 지도 화면 하단 한 줄 (시안 14 · 17 `.bar2`): 1 : 1.5 · 왼쪽 먹색 테두리 + 오른쪽 보라.
 * 확정 코스(코스 저장 · 경로 안내 시작)와 찜한 코스 상세(길안내 공유 · 수정완료)가 같은 틀을 쓴다.
 */
export function CourseActionBar({ secondary, primary, hint }: CourseActionBarProps) {
  return (
    <BottomActionBar className={styles.bar}>
      {hint ? <p className={styles.hint}>{hint}</p> : null}
      <button
        type="button"
        className={cn(styles.secondary, motionClass.pressable, "focus-ring")}
        onClick={secondary.onClick}
        disabled={secondary.disabled}
      >
        {secondary.icon}
        {secondary.label}
      </button>
      <button
        type="button"
        className={cn(styles.primary, motionClass.pressable, "focus-ring")}
        onClick={primary.onClick}
        disabled={primary.disabled}
      >
        <span
          key={primary.iconStampKey ?? 0}
          className={cn(styles.icon, primary.iconStampKey ? styles.iconStamp : undefined)}
        >
          {primary.icon}
        </span>
        {primary.label}
      </button>
    </BottomActionBar>
  );
}
