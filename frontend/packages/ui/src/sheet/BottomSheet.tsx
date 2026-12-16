"use client";

import { useId, type ReactNode, type RefObject } from "react";
import { createPortal } from "react-dom";

import { CloseIcon } from "../icon";
import { cn } from "../lib";
import { useSheetDialog } from "../lib/useSheetDialog";
import { useSheetPresence } from "./useSheetPresence";
import { useSheetDrag } from "./useSheetDrag";
import styles from "./css/BottomSheet.module.css";

export interface BottomSheetProps {
  open: boolean;
  /** ESC · 바깥 클릭으로 닫을 때 호출. 처리 중 닫기 금지 같은 조건은 호출부가 판단한다. */
  onClose: () => void;
  /** 시트 제목(가운데 정렬). dialog 이름으로도 쓰인다. */
  title: ReactNode;
  children: ReactNode;
  /** 열릴 때 포커스를 받을 요소. 없으면 시트 안 첫 포커스 가능 요소(없으면 시트 자체). */
  initialFocusRef?: RefObject<HTMLElement | null>;
  /** 초기 포커스를 다음 프레임으로 미룰지. */
  deferInitialFocus?: boolean;
  /** dialog 설명으로 연결할 요소 id (상태 문구 등). */
  describedBy?: string;
  /** 시트 패널에 더할 class. 앱 컬럼 폭처럼 앱이 정하는 값은 여기로 주입한다(기본 폭 제한 없음). */
  panelClassName?: string;
  /**
   * 아래로 끌어서 닫을 때 호출(선택, 2026-12-13). 주면 시트를 아래로 끌어 닫을 수 있다 — 없으면 끌기 없음.
   * 바깥 누름 · ESC 와 다른 동작을 할 수 있게 따로 받는다(보통 onClose 와 같은 함수).
   * 켜면 시트 안 세로 스크롤을 쓰지 않는다(세로 손짓은 끌기) — 짧은 확인 시트용.
   */
  onDragClose?: () => void;
  /**
   * 제목 줄 모양(선택). 기본 "center"(가운데 제목).
   * "start": 왼쪽 제목 18px 700 + 오른쪽 닫기(44px) — 코스 저장 시트(시안 15 `.tt`). 닫기 이름은 closeLabel.
   */
  header?: "center" | "start";
  /** header="start" 의 닫기 버튼 이름(읽기 프로그램). 기본 "닫기". */
  closeLabel?: string;
}

/**
 * bottom-sheet : 화면 아래에서 올라오는 시트 껍데기 (issue #227).
 *
 * 딤 · 시트 · 손잡이 · 제목과 dialog 접근성(role · aria-modal · 포커스 이동 · ESC · 바깥 클릭 닫기)을 맡는다.
 * 안쪽 내용(메뉴 · 폼)은 children 으로 받는다. 시트 제어는 `useSheetDialog`(issue #192)를 쓴다.
 * 코스 저장 시트 · 길안내 공유 시트가 같은 껍데기를 따로 그리던 것을 공용으로 묶었다.
 *
 * 전환(2026-11-18): 열릴 때 딤이 서서히 어두워지며 시트가 아래에서 올라오고, 닫힐 때 내려간 뒤 사라진다.
 * 닫히는 동안은 남아 있되 inert 라 누를 수 없고 열린 대화상자로 치지 않는다. 동작 줄이기 설정이면 움직임 없이 서서히 나타나고 사라진다.
 * 닫히는 동안에도 children 을 그대로 그리므로, 닫힘과 함께 내용이 비는 호출부는 마지막 내용을 붙잡아 둔다(PlaceInfoSheet).
 */
export function BottomSheet({
  open,
  onClose,
  title,
  children,
  initialFocusRef,
  deferInitialFocus,
  describedBy,
  panelClassName,
  onDragClose,
  header = "center",
  closeLabel = "닫기",
}: BottomSheetProps) {
  const titleId = useId();
  // 닫힘 애니메이션이 끝날 때까지 그려 둔다.
  const { present, closing, handleAnimationEnd } = useSheetPresence(open);
  const { dragProps, dragStyle, dragging } = useSheetDrag(onDragClose);
  const { mounted, dialogRef, handleBackdropClick } = useSheetDialog({
    open,
    onClose,
    initialFocusRef,
    deferInitialFocus,
  });

  if (!mounted || (!open && !present)) {
    return null;
  }

  return createPortal(
    <div
      className={styles.backdrop}
      data-state={open ? "open" : "closed"}
      inert={closing}
      onClick={handleBackdropClick}
    >
      <div
        ref={dialogRef}
        className={cn(styles.sheet, onDragClose && styles.draggable, dragging && styles.dragging, panelClassName)}
        style={dragStyle}
        {...dragProps}
        onAnimationEnd={handleAnimationEnd}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={describedBy}
        tabIndex={-1}
      >
        <div className={cn(styles.handle, header === "start" && styles.handleStart)} aria-hidden />
        {header === "start" ? (
          <div className={styles.headerStart}>
            <h2 id={titleId} className={styles.titleStart}>
              {title}
            </h2>
            <button type="button" className={cn(styles.close, "focus-ring")} aria-label={closeLabel} onClick={onClose}>
              <CloseIcon size={20} />
            </button>
          </div>
        ) : (
          <h2 id={titleId} className={styles.title}>
            {title}
          </h2>
        )}
        {children}
      </div>
    </div>,
    document.body,
  );
}
