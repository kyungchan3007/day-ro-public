import type { CSSProperties } from "react";

/** 삭제 뒤 카드 접힘 · 아래 카드 올라옴 시간(2026-12-13 사용자 확정 240ms 감속 = --duration-stamp). */
export const SAVED_CARD_COLLAPSE_MS = 240;

/** 젖힘 등장(Reveal) 지연은 여덟째 카드부터 같은 칸(70ms × 7)에 묶인다. */
const REVEAL_LAST_STEP = 7;
/** 카드 젖힘 등장 길이 420ms = 70ms × 6칸. 체크포인트 원은 그 뒤에 찍힌다(2026-12-13 사용자 확정). */
const REVEAL_DURATION_STEPS = 6;

/**
 * 카드 체크포인트 원이 찍히기 시작하는 순서(70ms 단위) — 그 카드의 젖힘 등장이 끝난 뒤.
 * @param cardIndex 목록 안 카드 순서(0부터).
 */
export function trailStartStep(cardIndex: number): number {
  return Math.min(cardIndex, REVEAL_LAST_STEP) + REVEAL_DURATION_STEPS;
}

/**
 * 체크포인트 원 · 사이 선 하나의 시작 지연(CSS 변수). 원 k 와 그 앞 선은 같은 순서로 찍힌다.
 * @param startStep `trailStartStep` 값.
 * @param index 원 순서(0부터).
 */
export function trailStepStyle(startStep: number, index: number): CSSProperties {
  return { "--trail-step": startStep + index } as CSSProperties;
}

/** 삭제 중 카드 상태: 접히는 카드 · 그 아래에서 올라오는 카드. */
export type SavedCardRemoval = "collapse" | "shift";

/**
 * 삭제 중 목록에서 이 카드가 할 움직임.
 * @param index 이 카드 순서.
 * @param removingIndex 지워지는 카드 순서(없으면 -1).
 */
export function savedCardRemoval(index: number, removingIndex: number): SavedCardRemoval | undefined {
  if (removingIndex < 0) return undefined;
  if (index === removingIndex) return "collapse";
  return index > removingIndex ? "shift" : undefined;
}
