import type { CSSProperties } from "react";

import { motionClass } from "@/shared/ui/motion";

import styles from "./css/SituationProgress.module.css";

export interface SituationProgressProps {
  current: number;
  total: number;
  /** 막대 · 숫자가 출발할 단계(앞 단계 · 첫 진입 0). current 와 같으면 고정. */
  from: number;
}

/**
 * 상황입력 진행 표시 (D-25 그대로 · D-20 단계 이동): 막대가 앞 단계 자리에서 늘어나고 "n/3" 의 n 이 굴러 바뀐다.
 */
export function SituationProgress({ current, total, from }: SituationProgressProps) {
  const moves = from !== current;
  const style = {
    "--progress-to": total > 0 ? Math.min(1, current / total) : 0,
    "--progress-from": total > 0 ? Math.min(1, from / total) : 0,
  } as CSSProperties;
  return (
    <div className="w-full">
      <div
        className={styles.track}
        role="progressbar"
        aria-label="진행 단계"
        aria-valuenow={current}
        aria-valuemin={1}
        aria-valuemax={total}
      >
        <div className={styles.fill} style={style} data-from={moves ? "" : undefined} />
      </div>
      <p className="px-4 pt-2 text-right text-control leading-5 font-medium text-text-muted sm:px-6">
        <span className={motionClass.rollBox}>
          <span className={moves ? motionClass.rollIn : undefined}>{current}</span>
        </span>
        /{total}
      </p>
    </div>
  );
}
