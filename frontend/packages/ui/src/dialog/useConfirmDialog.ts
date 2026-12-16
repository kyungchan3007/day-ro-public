"use client";

import { useRef } from "react";

import { useIsClient, useModalDialog } from "../lib";

export interface UseConfirmDialogOptions {
  open: boolean;
  onClose: () => void;
  /** 처리 중이면 ESC 닫기를 막는다. */
  pending: boolean;
}

/**
 * 확인 대화상자 상태 — 클라이언트 렌더 여부와 포커스.
 * 열리면 확인 버튼으로 포커스, 닫히면 직전 포커스로 복원한다.
 * pending 중에는 ESC 닫기를 막고, 포커스 대상이 없으면 다이얼로그 자체에 포커스를 묶는다.
 */
export function useConfirmDialog({ open, onClose, pending }: UseConfirmDialogOptions) {
  const mounted = useIsClient();
  const confirmRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useModalDialog({
    open,
    onEscape: () => {
      if (!pending) onClose();
    },
    initialFocusRef: confirmRef,
    lockWhenEmpty: true,
  });
  return { mounted, confirmRef, dialogRef };
}
