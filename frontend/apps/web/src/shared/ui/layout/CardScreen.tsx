import type { ReactNode } from "react";

import { cn, LogoHorizontal } from "@dayro/ui";

import { AppShell } from "./AppShell";
import styles from "./css/CardScreen.module.css";

export interface CardScreenShellProps {
  children?: ReactNode;
  /** 화면 위 왼쪽 뒤로 버튼 자리(나이 확인 ‹ 이전, issue #528). 움직이지 않는다. */
  back?: ReactNode;
}

/**
 * card-screen-shell : 로고 + 가운데 카드 화면의 바깥 골격.
 * 로그인 · 나이 확인 · 해지 안내(widgets/auth)와 오류 화면(widgets/error)이 함께 쓴다.
 */
export function CardScreenShell({ children, back }: CardScreenShellProps) {
  return (
    // 컬럼 바탕이 프레임 색과 같아 데스크톱 테두리를 그리면 빈 상자만 보인다 → 테두리 없음.
    <AppShell className={styles.shell} framed={false}>
      {back ? <div className={styles.back}>{back}</div> : null}
      <div className={styles.logoWrap}>
        <LogoHorizontal priority />
      </div>
      {children}
    </AppShell>
  );
}

export interface ScreenCardProps {
  /** 카드 제목(h1)의 id. */
  labelledBy: string;
  children?: ReactNode;
}

/** screen-card : 카드 골격 화면의 흰 카드. */
export function ScreenCard({ labelledBy, children }: ScreenCardProps) {
  return (
    <section
      aria-labelledby={labelledBy}
      className={cn(styles.card, "rounded-xl border border-border bg-surface p-6 shadow-sm sm:p-8")}
    >
      {children}
    </section>
  );
}
