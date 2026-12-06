"use client";

import { useEffect, useRef } from "react";
import { useControllableState, useIsClient, useModalDialog } from "@dayro/ui/hooks";

export interface UseSideMenuOptions {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
}

/**
 * 사이드 메뉴 드로어 상태 — 열림(제어 · 비제어), 클라이언트 렌더 여부, 대화상자 포커스.
 * 열리면 닫기 버튼으로 포커스(스크롤 없이) · 패널 스크롤 맨 위로, ESC 닫기, Tab 순환(포커스 복원은 하지 않음).
 */
export function useSideMenu({ open: openProp, defaultOpen = false, onOpenChange }: UseSideMenuOptions) {
  const [open, setOpen] = useControllableState({
    value: openProp,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  });
  const closeRef = useRef<HTMLButtonElement>(null);
  // portal 은 클라이언트에서만 렌더한다(hydration-safe).
  const mounted = useIsClient();
  const panelRef = useModalDialog({
    open,
    onEscape: () => setOpen(false),
    initialFocusRef: closeRef,
    restoreFocus: false,
  });
  // 패널은 닫혀도 마운트된 채라 스크롤 위치가 남는다. 초기 포커스는 스크롤 없이 옮기므로(#487)
  // 다시 열 때 맨 위로 되돌려 닫기 버튼(첫 포커스)이 보이게 한다.
  useEffect(() => {
    if (open && panelRef.current) panelRef.current.scrollTop = 0;
  }, [open, panelRef]);
  return { open, setOpen, closeRef, mounted, panelRef };
}
