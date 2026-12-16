import type { ReactNode } from "react";
import { cn } from "@dayro/ui";

import { Illustration, type IllustrationName } from "@/shared/ui";
import styles from "./css/StepHeading.module.css";

export interface StepHeadingProps {
  children: ReactNode;
  /** 제목 오른쪽 작은 그림(시안 09 · 10). 없으면 제목만. */
  illustration?: IllustrationName;
  /** 화면별 위 여백 등 배치만 넘긴다. */
  className?: string;
}

/**
 * 상황입력 단계(목적 · 지역 · 시간) 큰 제목 (issue #309).
 * 세 화면이 같은 글자 스타일을 따로 적던 것을 이 슬라이스 안에서 묶었다.
 * 2026-12 개편(D-44 · D-46 · D-48 시안 08~10): 왼쪽 정렬, 2 · 3단계는 오른쪽에 작은 그림(96px).
 */
export function StepHeading({ children, illustration, className }: StepHeadingProps) {
  const title = (
    <h1 className={cn("text-left text-display font-bold leading-snug text-text-strong", !illustration && className)}>
      {children}
    </h1>
  );
  if (!illustration) return title;
  return (
    <div className={cn(styles.header, className)}>
      {title}
      <Illustration name={illustration} width={96} priority className={styles.illustration} />
    </div>
  );
}
