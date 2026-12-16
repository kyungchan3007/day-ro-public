import { cn } from "@dayro/ui";
import { situationStatic } from "@/shared/static/situation";

import styles from "./css/GenerateQuotaHint.module.css";

export interface GenerateQuota {
  /** 오늘 코스 만들기 남은 횟수(모르면 3). */
  remaining: number;
  /** 둘 다 끝났거나 이어 갈 결과가 없어 추천받기가 비활성이면 true — 숫자도 회색. */
  blocked: boolean;
}

/**
 * 상황 단계 하단 버튼 바로 위 "오늘 코스 만들기 남은 n회" (시안 29-01 · 03).
 * 1 · 2 · 3단계 같은 자리 · 같은 글자, 숫자만 진한 보라(결과 화면 "남은 n회"와 같은 모양) · 비활성이면 회색.
 * 움직임 없음 — 하단 칸은 단계 이동(F)에서 고정이고 단계 사이 값이 바뀌지 않는다.
 */
export function GenerateQuotaHint({ remaining, blocked }: GenerateQuota) {
  const copy = situationStatic.generateQuota;
  return (
    <p className={styles.hint}>
      {copy.prefix}
      <b className={cn(styles.count, blocked && styles.blocked)}>{remaining}</b>
      {copy.suffix}
    </p>
  );
}
