import { cn } from "@dayro/ui";

import styles from "./css/Motion.module.css";

export interface SelectDotProps {
  checked: boolean;
  className?: string;
}

/**
 * 선택 원 점 (모션 규칙 D · 시안 09 동네 줄 · 10 목적 카드). 고리 안 보라 점이 도장처럼 찍히고(240ms 튕김),
 * 다른 걸 고르면 조용히 작아진다(160ms). 장식 — 선택 상태는 감싼 칸의 aria-checked 로 전한다.
 * 체크 표시 원(가입 약관 등)은 `SelectStamp`.
 */
export function SelectDot({ checked, className }: SelectDotProps) {
  return <span aria-hidden="true" data-checked={checked} className={cn(styles.dot, className)} />;
}
