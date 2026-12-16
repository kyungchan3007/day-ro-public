import type { PurposeChoice, SituationAnswers } from "@/entities/course";
import { situationStatic } from "@/shared/static/situation";
import { SwapText } from "@/shared/ui/motion";
import { cn } from "@dayro/ui";

import { PURPOSE_SWAP_ITEMS, buildConditionRows } from "./condition-rows";
import styles from "./css/SituationConditionBox.module.css";

export interface SituationConditionBoxProps {
  /** 1 · 2단계에서 고른 값(시간 · 장소 수 · 지역). */
  answers: SituationAnswers;
  /** 지금 고른 목적. 고르기 전이면 빈칸. */
  purpose?: PurposeChoice;
  className?: string;
}

const copy = situationStatic.conditions;

/**
 * 3단계 "이 조건으로 코스를 만들어요" 상자(개편 D-49 시안 10).
 * 목적 값은 고를 때마다 위로 넘어가며 바뀐다(모션 규칙 B). 고르기 전에는 빈칸(2026-12-12 사용자).
 */
export function SituationConditionBox({ answers, purpose, className }: SituationConditionBoxProps) {
  return (
    <section aria-label={copy.ariaLabel} className={cn(styles.box, className)}>
      <p className={styles.title}>{copy.title}</p>
      <dl className={styles.rows}>
        {buildConditionRows(answers).map((row) => (
          <div key={row.key} className={styles.row}>
            <dt className={styles.label}>{row.label}</dt>
            <dd className={styles.value}>{row.value}</dd>
          </div>
        ))}
        <div className={styles.row}>
          <dt className={styles.label}>{copy.labels.purpose}</dt>
          <dd className={styles.value}>
            <SwapText items={PURPOSE_SWAP_ITEMS} activeKey={purpose ?? null} className={styles.swap} />
          </dd>
        </div>
      </dl>
    </section>
  );
}
