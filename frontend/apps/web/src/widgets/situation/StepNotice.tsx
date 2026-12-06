import styles from "./css/StepNotice.module.css";

/**
 * 상황입력 단계 화면 버튼 위 안내 (목적 · 시간 화면 공용).
 * 토스트는 금방 사라지므로 실패 · 만료 안내는 다음 행동 버튼 바로 위에 남긴다(issue #341).
 */
export function StepNotice({ message }: { message: string }) {
  return (
    <p role="alert" className={styles.notice}>
      {message}
    </p>
  );
}
