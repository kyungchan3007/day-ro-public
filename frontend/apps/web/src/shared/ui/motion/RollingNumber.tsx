"use client";

import styles from "./css/Motion.module.css";
import { useRollingNumber } from "./useRollingNumber";

export interface RollingNumberProps {
  value: number;
  /** 숫자 뒤 단위(예: "개" · "곳"). 굴리지 않는다. */
  suffix?: string;
  className?: string;
  /** 처음 등장 때 0 부터 세어 올릴지. 기본 true. false 면 바뀔 때만 굴린다(남은 횟수 · 글자 수). */
  countUp?: boolean;
}

/**
 * 숫자 카운트업 · 굴림 (D-17). 날짜 · 시각 · 평점 · 주소에는 쓰지 않는다.
 * 읽기 프로그램에는 끝 값만 읽힌다(움직이는 숫자는 aria-hidden).
 */
export function RollingNumber({ value, suffix, className, countUp = true }: RollingNumberProps) {
  const { display, rollKey, countsUp, down } = useRollingNumber(value, { countUp });
  // 카운트업 없는 숫자(남은 횟수 · 글자 수)는 보이는 값이 늘 끝 값 → 읽기용 사본 없이 그대로 읽힌다("남은 3회" 한 덩어리).
  if (!countUp) {
    return (
      <span className={className}>
        <span className={styles.number}>
          <span key={rollKey} className={rollKey > 0 ? (down ? styles.numberRollDown : styles.numberRoll) : undefined}>
            {display}
          </span>
        </span>
        {suffix}
      </span>
    );
  }
  return (
    <span className={className}>
      <span className="sr-only">
        {value}
        {suffix}
      </span>
      <span aria-hidden="true" className={styles.number}>
        <span key={rollKey} className={
            rollKey > 0 ? (down ? styles.numberRollDown : styles.numberRoll) : countsUp || !countUp ? undefined : styles.numberRoll
          }>
          {display}
        </span>
      </span>
      {suffix ? <span aria-hidden="true">{suffix}</span> : null}
    </span>
  );
}
