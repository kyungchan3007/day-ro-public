import { situationStatic } from "@/shared/static/situation";
import { RollingNumber } from "@/shared/ui/motion";

import styles from "./css/TimeDurationBox.module.css";

export interface TimeDurationBoxProps {
  /** 함께하는 시간(시간 · 분). */
  hours: number;
  minutes: number;
  overnight?: boolean;
  /** 오른쪽 범위 문구(예: "2시간 ~ 12시간 사이로 골라요"). */
  rangeLabel: string;
  /** 범위를 벗어났을 때 상자 아래 안내. 없으면 안 보임. */
  warning?: string | null;
  className?: string;
}

const copy = situationStatic.time;

/**
 * 함께하는 시간 한 줄 상자 (D-44 · D-45). 시간 숫자는 처음 카운트업, 바뀌면 굴림(모션 규칙 C).
 */
export function TimeDurationBox({ hours, minutes, overnight = false, rangeLabel, warning, className }: TimeDurationBoxProps) {
  return (
    <div className={className}>
      <div className={styles.box}>
        <p className={styles.together}>
          <span className={styles.duration}>
            {hours > 0 ? <RollingNumber value={hours} suffix="시간" /> : null}
            {hours > 0 && minutes > 0 ? " " : null}
            {minutes > 0 || hours === 0 ? <RollingNumber value={minutes} suffix="분" /> : null}
          </span>{" "}
          {copy.togetherSuffix}
          {overnight ? <span className={styles.duration}>{copy.overnightSuffix}</span> : null}
        </p>
        <p className={styles.range}>{rangeLabel}</p>
      </div>
      {warning ? <p className={styles.warning}>{warning}</p> : null}
    </div>
  );
}
