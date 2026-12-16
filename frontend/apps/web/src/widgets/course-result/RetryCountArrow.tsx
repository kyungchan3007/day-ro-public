import { useId } from "react";

import styles from "./css/RetryCountArrow.module.css";

/**
 * 결과 화면 "남은 n회" 화살표 — A 통통(시안 29-02 ③, 12-13 확정).
 * 굵은 둥근 화살표(꼬리 연보라 → 진보라). "남은 n회" 왼쪽에 톡 튀어나와 오른쪽으로 콕콕 3번 가리킨 뒤 사라진다.
 * 장식이라 읽기 프로그램에는 숨긴다.
 */
export function RetryCountArrow() {
  const gradientId = useId();
  return (
    <span className={styles.arrow} aria-hidden data-testid="retry-count-arrow">
      <svg viewBox="0 0 48 24" width="48" height="24">
        <defs>
          <linearGradient id={gradientId} gradientUnits="userSpaceOnUse" x1="6" y1="0" x2="30" y2="0">
            <stop offset="0" stopColor="var(--color-primary-cue-tail)" />
            <stop offset="1" stopColor="var(--color-primary)" />
          </linearGradient>
        </defs>
        <path d="M7 12h22" stroke={`url(#${gradientId})`} strokeWidth="7" strokeLinecap="round" fill="none" />
        <path
          d="M28 5.5 L39 12 L28 18.5 Z"
          fill="var(--color-primary)"
          stroke="var(--color-primary)"
          strokeWidth="4"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
}
