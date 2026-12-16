import { Fragment } from "react";

import { trailStepStyle } from "../model/saved-list-motion";
import styles from "./css/SavedCourseTrail.module.css";

export interface SavedCourseTrailProps {
  /** 장소 수 = 원 개수. 마지막 원은 이중 원. */
  count: number;
  /** 첫 원이 찍히는 순서(70ms 단위, `trailStartStep`). */
  startStep: number;
}

/**
 * 찜한 코스 카드 아래 줄 코스 모양 (시안 16 `.tk`): 장소 수만큼 체크포인트 원을 선으로 잇고 마지막은 이중 원.
 * 왼쪽부터 하나씩 도장처럼 찍히고 사이 선은 앞 원에서 그어진다. 장식 — 장소 수는 옆 "n곳" 글자가 전한다.
 */
export function SavedCourseTrail({ count, startStep }: SavedCourseTrailProps) {
  return (
    <span aria-hidden="true" className={styles.trail}>
      {Array.from({ length: count }, (_, index) => (
        <Fragment key={index}>
          {index > 0 ? <span className={styles.link} style={trailStepStyle(startStep, index)} /> : null}
          <span
            className={styles.dot}
            data-last={index === count - 1}
            style={trailStepStyle(startStep, index)}
          />
        </Fragment>
      ))}
    </span>
  );
}
