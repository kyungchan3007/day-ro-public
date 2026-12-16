import { cn } from "@dayro/ui";

import styles from "./css/Motion.module.css";

export interface SelectStampProps {
  checked: boolean;
  className?: string;
}

/**
 * 선택 원 도장 (D-18 · D-22). 고르면 보라 원 + 체크가 튕기며 찍힌다(240ms, 튕김은 이 순간만).
 * 장식 — 선택 상태는 감싼 버튼의 aria-pressed · aria-checked 로 전달한다.
 */
export function SelectStamp({ checked, className }: SelectStampProps) {
  return (
    <span aria-hidden="true" data-checked={checked} className={cn(styles.stamp, className)}>
      <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
        <path
          d="M2.5 6.2 4.9 8.5 9.5 3.6"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
}
