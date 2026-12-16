import styles from "./css/SituationStepShell.module.css";

/**
 * 꺼져 있으면 회색, 켜지면 보라로 바뀌는 버튼 class(모션 규칙 D, 240ms).
 * 단계 다음 버튼이 쓴다(시안 28). 만드는 중 버튼은 로딩 "코스 만드는 중" → 완성 버튼으로 바꿔 끼운다(features/situation CourseGenerateCta, issue #555).
 */
export const stepGateClass = styles.gate;
