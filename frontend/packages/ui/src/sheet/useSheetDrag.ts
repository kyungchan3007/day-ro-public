"use client";

import { useState, type CSSProperties, type PointerEvent } from "react";

/** 이만큼(px) 넘게 아래로 끌고 놓으면 닫는다. */
export const SHEET_DRAG_CLOSE_PX = 80;

/** 끌기를 시작하지 않는 요소(누르는 조작이 우선). */
const INTERACTIVE = "button, a, input, textarea, select, label, [role='button']";

/**
 * 바텀시트 아래로 끌어서 닫기 (2026-12-13, 시안 29 "아래로 끌기 = 그만 볼래").
 * 끄는 동안 손가락을 따라 내려가고(`translate`, 열고 닫는 `transform` 애니메이션과 따로 움직임),
 * 놓을 때 기준보다 많이 내려갔으면 닫기 · 아니면 제자리로 돌아간다. 위로는 움직이지 않는다.
 * @param onDragClose 끌어서 닫을 때 호출. 없으면 끌기를 쓰지 않는다.
 */
export function useSheetDrag(onDragClose?: () => void) {
  const [drag, setDrag] = useState<{ pointerId: number; startY: number; offset: number } | null>(null);

  if (!onDragClose) {
    return { dragProps: {}, dragStyle: undefined, dragging: false };
  }

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0 || (event.target as Element).closest(INTERACTIVE)) {
      return;
    }
    event.currentTarget.setPointerCapture?.(event.pointerId);
    setDrag({ pointerId: event.pointerId, startY: event.clientY, offset: 0 });
  };

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (!drag || drag.pointerId !== event.pointerId) {
      return;
    }
    setDrag({ ...drag, offset: Math.max(0, event.clientY - drag.startY) });
  };

  const finish = (event: PointerEvent<HTMLDivElement>) => {
    if (!drag || drag.pointerId !== event.pointerId) {
      return;
    }
    const shouldClose = drag.offset > SHEET_DRAG_CLOSE_PX;
    setDrag(null);
    if (shouldClose) {
      onDragClose();
    }
  };

  const dragStyle: CSSProperties | undefined = drag
    ? { translate: `0 ${drag.offset}px`, transition: "none", touchAction: "none" }
    : undefined;

  return {
    dragProps: { onPointerDown, onPointerMove, onPointerUp: finish, onPointerCancel: finish },
    dragStyle,
    dragging: drag != null,
  };
}
