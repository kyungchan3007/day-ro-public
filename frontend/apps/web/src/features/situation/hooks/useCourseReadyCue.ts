"use client";

import { useEffect, useRef, useState } from "react";

import { isReadyTransition, playReadyHaptic } from "../model/generation/ready-cue";

/**
 * 코스 완성 진동 (QA #22, issue #203 · 개편 D-51).
 * 마지막 핀이 꽂혀 완성되는 순간 지원 기기에서 짧게 한 번 진동한다.
 * 처음부터 코스가 준비된 채 열린 화면(돌아온 경우)은 진동하지 않는다.
 * 버튼 반짝임 · 팝은 뺐다(회색 → 보라 240ms 만, 2026-12-12 사용자).
 * @param ready 코스 응답이 왔는지.
 * @param complete 마지막 핀까지 꽂혀 완성됐는지(`useLoadingPins`).
 */
export function useCourseReadyCue(ready: boolean, complete: boolean): void {
  const [readyOnMount] = useState(ready);
  const prevRef = useRef(complete);

  useEffect(() => {
    const prev = prevRef.current;
    prevRef.current = complete;
    if (readyOnMount || !isReadyTransition(prev, complete)) {
      return;
    }
    playReadyHaptic({
      vibrate: typeof navigator.vibrate === "function" ? navigator.vibrate.bind(navigator) : undefined,
      visibilityState: document.visibilityState,
    });
  }, [complete, readyOnMount]);
}
