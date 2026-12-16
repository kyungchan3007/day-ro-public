import type { CSSProperties } from "react";

import styles from "./css/Motion.module.css";

/**
 * 요소에 직접 붙이는 모션 class (D-18).
 * - `pressable`: 누르는 동안 0.97 눌림 (+ 호버 색 · 테두리 · 그림자 전환 140ms)
 * - `fadeCascade`: 자식이 하나씩 옅게 등장(70ms 간격). 비활성 칸(inert, 캐러셀의 지금 아닌 장) 안에서는 멈췄다가 보이면 다시 시작
 * - `softIn`: 6px 아래에서 옅게 → 진하게 등장(모션 규칙 A · B 부제 · 버튼 · 입력 칸). 순서는 `motionOrder()`
 * - `floatIn`: 그림 한 번 떠오름(12px 아래 → 제자리, 모션 규칙 H 로그인). 순서는 `motionOrder()`
 * - `choiceStamp`: 체크박스 한 줄(@dayro/ui `Choice` className)에 붙이면 체크 순간 표시가 도장처럼 찍힘(240ms 튕김, D-18)
 * - `hop`: 3D 아이콘에 붙이면, 감싼 칸이 고른 상태(aria-pressed · aria-checked · aria-selected · data-selected = true)가 될 때 한 번 뜀
 * - `rollBox` + `rollIn`: 글자 그대로 둔 숫자 굴림(D-17). `rollBox` 칸 안 숫자 span 에 `rollIn` 을 붙이고 값마다 key 를 바꾸면
 *   새 값이 아래서 굴러 올라온다. 읽기용 숨은 글자를 따로 두지 않아 글자 내용이 그대로다(예: 진행 "1/3" · 상태 "장소 3곳").
 *   읽기용 숨은 글자 · 카운트업이 필요하면 `RollingNumber`
 */
export const motionClass = {
  pressable: styles.pressable,
  fadeCascade: styles.fadeCascade,
  softIn: styles.softIn,
  floatIn: styles.floatIn,
  choiceStamp: styles.choiceStamp,
  hop: styles.hop,
  rollBox: styles.number,
  rollIn: styles.numberRoll,
} as const;

/**
 * 등장 순서(70ms 단위) — `softIn` · `floatIn` · `fadeCascade`(첫 자식 시작) 의 지연.
 * 한 화면 안에서 제목(줄 가림 0 · 1) 뒤로 부제 · 그림 · 버튼이 차례로 이어지게 번호를 준다.
 * @param order 0부터. 0 이면 바로.
 */
export function motionOrder(order: number): CSSProperties {
  return { "--motion-order": order } as CSSProperties;
}
