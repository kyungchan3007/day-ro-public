"use client";

import { useEffect, useEffectEvent, useState } from "react";

/** 시트 닫힘(모션 규칙 G 240ms)을 보여준 뒤 이동한다. */
export const LIMIT_SHEET_LEAVE_MS = 240;

/**
 * 한도 시트 선택 처리 (features/situation, 시안 29-02).
 * 고르면 먼저 시트를 닫고(G 닫기 240ms) 그 뒤에 이동한다 — 화면이 바로 바뀌면 닫힘이 보이지 않는다.
 * 두 번 눌러도 한 번만 이동한다.
 * @param open 시트를 띄울 상황인지.
 * @param onContinue 다른 코스도 볼래 → 마지막 결과.
 * @param onStop 그만 볼래 · 바깥 · ESC · 끌기 → 홈.
 */
export function useCourseLimitSheet(open: boolean, onContinue: () => void, onStop: () => void) {
  const [leaving, setLeaving] = useState<"continue" | "stop" | null>(null);
  // 고른 순간의 동작으로 한 번만 이동한다(부모가 다시 그려 함수가 바뀌어도 타이머를 다시 걸지 않는다).
  const leave = useEffectEvent((kind: "continue" | "stop") => (kind === "continue" ? onContinue() : onStop()));

  useEffect(() => {
    if (!leaving) {
      return;
    }
    const timer = setTimeout(() => leave(leaving), LIMIT_SHEET_LEAVE_MS);
    return () => clearTimeout(timer);
  }, [leaving]);

  const choose = (kind: "continue" | "stop") => () => {
    setLeaving((current) => current ?? kind);
  };

  return { open: open && leaving == null, onContinue: choose("continue"), onStop: choose("stop") };
}
