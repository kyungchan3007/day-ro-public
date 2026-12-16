import Link from "next/link";
import type { ReactNode } from "react";

import { cn } from "@dayro/ui";
import { motionClass } from "@/shared/ui/motion";

import { homeStatic } from "@/shared/static/home";

import { GuestSavedButton } from "./GuestSavedButton";
import styles from "./css/HomePurposes.module.css";

export interface HomeBottomBarProps {
  /**
   * 비회원 홈이면 "찜한 코스" 시트 안 로그인 버튼(issue #530 D-06). 있으면 이동 대신 시트를 연다.
   * 회원 홈은 넣지 않는다 → 지금처럼 `/saved` 링크.
   */
  guestLoginAction?: ReactNode;
}

/** 홈 하단 바 (D-42 · D-73): "코스 만들기"(보라) + "♡ 찜한 코스"(먹색 테두리). 바는 고정, 버튼은 누르면 0.97 · 데스크톱 호버 B안. */
export function HomeBottomBar({ guestLoginAction }: HomeBottomBarProps = {}) {
  const { create, saved } = homeStatic.actions;
  const savedClass = cn(styles.secondary, motionClass.pressable);
  const savedContent = (
    <>
      <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round">
        <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" />
      </svg>
      {saved.label}
    </>
  );
  return (
    <div className={styles.bar}>
      <Link href={create.href} className={cn(styles.cta, motionClass.pressable)}>
        {create.label}
      </Link>
      {guestLoginAction ? (
        <GuestSavedButton className={savedClass} loginAction={guestLoginAction}>
          {savedContent}
        </GuestSavedButton>
      ) : (
        <Link href={saved.href} className={savedClass}>
          {savedContent}
        </Link>
      )}
    </div>
  );
}
