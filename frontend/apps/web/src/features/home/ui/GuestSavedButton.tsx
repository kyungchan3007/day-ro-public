"use client";

import type { ReactNode } from "react";

import { buttonClassName, cn } from "@dayro/ui";
import { homeStatic } from "@/shared/static/home";
import { BottomSheet } from "@/shared/ui/sheet";

import { useGuestSavedSheet } from "../hooks/useGuestSavedSheet";

export interface GuestSavedButtonProps {
  /** 하단 바 버튼 className(회원 링크와 같은 모양). */
  className?: string;
  /** 버튼 안(하트 아이콘 + "찜한 코스"). */
  children: ReactNode;
  /** 시트 안 로그인 버튼(카카오 시작 폼). auth 조각이라 화면 조합(widget)이 넣는다. */
  loginAction: ReactNode;
}

/**
 * 비회원 홈 "♡ 찜한 코스" (features/home, issue #530 D-06, 시안 27-02).
 * 찜한 코스는 로그인이 필요해 이동하지 않고 시트를 연다 — 카카오 로그인 / 계속 둘러보기.
 * 계속 둘러보기 · ESC · 바깥 누름은 시트만 닫는다(홈 그대로). 시트 열기 · 닫기 모션은 공용 바텀시트.
 */
export function GuestSavedButton({ className, children, loginAction }: GuestSavedButtonProps) {
  const { open, show, close } = useGuestSavedSheet();
  const copy = homeStatic.savedLoginSheet;

  return (
    <>
      <button type="button" className={className} aria-haspopup="dialog" onClick={show}>
        {children}
      </button>
      <BottomSheet open={open} onClose={close} title={copy.title}>
        <div className="flex flex-col gap-2 pt-2">
          {loginAction}
          <button
            type="button"
            className={cn(buttonClassName({ variant: "secondary", size: "lg", fullWidth: true }))}
            onClick={close}
          >
            {copy.continueLabel}
          </button>
        </div>
      </BottomSheet>
    </>
  );
}
