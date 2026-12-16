"use client";

import { useEffect, type MouseEvent } from "react";

/**
 * 홈 바로가기 링크 공통 동작 — 목적 바로가기 · 많이 찾는 동네 칩 (issue #332).
 * - 홈이 보이면(뒤로가기 복원 포함) 이전 바로가기는 취소된 것이다. 안 지우면 다음 일반 진입에 적용된다.
 * - 같은 탭에서 여는 일반 클릭일 때만 값을 맡긴다. 새 탭 · 새 창으로 여는 클릭은 이 탭을 떠나지 않는다.
 * @param write 값을 맡기는 함수.
 * @param clear 맡긴 값을 버리는 함수.
 * @returns 링크 onClick.
 */
export function useEntryPresetLink(write: () => void, clear: () => void) {
  useEntryPresetReset(clear);

  return (event: MouseEvent<HTMLAnchorElement>) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
    write();
  };
}

/**
 * 홈이 보이면(마운트 · bfcache 복원) 맡겨 둔 바로가기 값을 버린다. 링크가 없는 빈 상태에서도 같은 규칙을 쓴다.
 * @param clear 맡긴 값을 버리는 함수.
 */
export function useEntryPresetReset(clear: () => void): void {
  useEffect(() => {
    clear();
    const onPageShow = (event: PageTransitionEvent) => {
      if (event.persisted) clear();
    };
    window.addEventListener("pageshow", onPageShow);
    return () => window.removeEventListener("pageshow", onPageShow);
    // 마운트 · bfcache 복원 때만 정리한다.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}
