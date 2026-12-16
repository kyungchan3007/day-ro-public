import { Fragment, type CSSProperties } from "react";

import styles from "./css/PlaceCheckpoints.module.css";

export interface PlaceCheckpointsProps {
  /** 고른 장소 수(보라 원 개수). */
  count: number;
  /** 원 개수(최대 장소 수). */
  max: number;
  className?: string;
}

/**
 * 장소 수 체크포인트 원 (D-44 · D-45). 고른 수만큼 원이 하나씩 보라로 채워지고 사이 선도 보라로 이어진다.
 * 장식 — 값은 옆 상태 글자("장소 3곳")가 전한다.
 */
export function PlaceCheckpoints({ count, max, className }: PlaceCheckpointsProps) {
  return (
    <span aria-hidden="true" className={className}>
      <span className={styles.row}>
        {Array.from({ length: max }, (_, index) => (
          <Fragment key={index}>
            {index > 0 ? <span className={styles.link} data-on={index < count} style={{ "--checkpoint-order": index } as CSSProperties} /> : null}
            <span className={styles.dot} data-on={index < count} style={{ "--checkpoint-order": index } as CSSProperties} />
          </Fragment>
        ))}
      </span>
    </span>
  );
}
