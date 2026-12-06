import type { ReactNode } from "react";

import { cn, LogoHorizontal } from "@dayro/ui";

import { AppShell } from "./AppShell";
import styles from "./css/CardScreen.module.css";

export interface CardScreenShellProps {
  children?: ReactNode;
}

/**
 * card-screen-shell : 로고 + 가운데 카드 화면의 바깥 골격.
 * 로그인 · 나이 확인 · 해지 안내(widgets/auth)와 오류 화면(widgets/error)이 함께 쓴다.
 */
export function CardScreenShell({ children }: CardScreenShellProps) {
  return (
    <AppShell className={styles.shell}>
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

/** 카드 폭(100%)에 맞춰 카드 위 · 아래에 놓는 조각용 class. */
export const screenCardWidthClass = styles.card;
