import { cn } from "@dayro/ui";

import type { SituationAnswers } from "@/entities/course";

import { buildLoadingChips } from "./loading-chips";
import styles from "./css/SituationLoadingChips.module.css";

export interface SituationLoadingChipsProps {
  answers?: SituationAnswers;
  className?: string;
}

/**
 * 만드는 중 화면 고른 조건 칩 (개편 D-50 시안 12): 테두리 알약 · 보라 선 아이콘.
 * 움직이지 않는다(조건은 이미 정해짐). 예전 위로 넘어가는 티커를 대신한다.
 */
export function SituationLoadingChips({ answers, className }: SituationLoadingChipsProps) {
  if (!answers) return null;
  const chips = buildLoadingChips(answers);
  if (chips.length === 0) return null;
  return (
    <ul className={cn(styles.chips, className)} aria-label="고른 조건">
      {chips.map(({ key, Icon, label }) => (
        <li key={key} className={styles.chip}>
          {Icon ? <Icon size={13} className={styles.icon} aria-hidden /> : null}
          {label}
        </li>
      ))}
    </ul>
  );
}
