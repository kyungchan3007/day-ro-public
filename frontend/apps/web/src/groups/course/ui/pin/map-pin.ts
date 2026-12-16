import styles from "./css/MapPin.module.css";

/**
 * 지도 핀 클래스 이름 (D-76, 2026-12-12 사용자: 3D 핀 → 번호 동그라미). 카카오 오버레이처럼 HTML 문자열로 그려야 하는 곳도 같은 CSS 를 쓰게 내보낸다.
 * - `pin`: 크기 0 인 기준점(장소 점). 위치는 쓰는 쪽이 정한다
 * - `dot` · `number`: 번호 동그라미 · 그 안 숫자. 첫 장소는 `dot` 에 `data-first="true"`(흰 바탕 · 보라 글자)
 * - `drop`: `pin` 에 더하면 꽂힘 모션. 함께 CSS 변수 `--pin-delay`(예: `0ms`)를 꼭 넣는다 — 숫자가 그 뒤 200ms 에 찍힌다
 * - `rollUp` · `rollDown`: 순서를 바꿔 번호가 바뀔 때 `number` 에 더한다(커지면 아래서 위로 · 작아지면 위에서 아래로, 시안 28 · 모션 규칙 C)
 */
export const mapPinClass = {
  pin: styles.pin,
  dot: styles.dot,
  number: styles.number,
  drop: styles.drop,
  rollUp: styles.rollUp,
  rollDown: styles.rollDown,
} as const;
