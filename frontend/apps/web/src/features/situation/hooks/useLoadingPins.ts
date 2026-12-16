"use client";

import { useEffect, useRef, useState } from "react";

import { usePrefersReducedMotion } from "@/shared/ui/motion";

import {
  getLoadingPinEvents,
  getLoadingPinProgress,
  getLoadingPinTimeline,
} from "../model/generation/loading-pins";

export interface LoadingPins {
  /** 꽂힌 핀 수(1~3). */
  landed: number;
  /** 그어진 선 수(0~2). */
  drawn: number;
  /** 마지막 핀까지 꽂혀 완성됐는지. 제목 · 버튼 · 진동이 이 값을 따른다. */
  complete: boolean;
}

/**
 * 만드는 중 지도 핀 진행 (D-50 · D-77). 순서 규칙은 model `getLoadingPinTimeline`.
 * 코스 응답(ready)이 온 때를 재서 마지막 핀 때를 정하고, 핀 · 선 · 완성 때마다 한 번씩 다시 그린다.
 */
export function useLoadingPins(ready: boolean): LoadingPins {
  const reduced = usePrefersReducedMotion();
  const startRef = useRef<number | null>(null);
  const readyAtRef = useRef<number | null>(null);
  const [elapsed, setElapsed] = useState(0);
  const [readyAt, setReadyAt] = useState<number | null>(null);

  useEffect(() => {
    startRef.current ??= Date.now();
    const start = startRef.current;
    if (ready && readyAtRef.current === null) readyAtRef.current = Date.now() - start;
    if (!ready) readyAtRef.current = null;
    const at = readyAtRef.current;
    const now = Date.now() - start;
    const timers = [
      // 응답 때를 그리기 값으로 옮긴다(effect 안 바로 setState 대신 다음 틱).
      setTimeout(() => setReadyAt(at), 0),
      ...getLoadingPinEvents(getLoadingPinTimeline(at, reduced)).map((event) =>
        setTimeout(() => setElapsed((prev) => Math.max(prev, event)), Math.max(0, event - now)),
      ),
    ];
    return () => timers.forEach(clearTimeout);
  }, [ready, reduced]);

  // 응답이 무효(ready=false)로 돌아오면 같은 그림부터 완성 · 마지막 핀을 거둔다(타이머를 기다리지 않음).
  return getLoadingPinProgress(getLoadingPinTimeline(ready ? readyAt : null, reduced), elapsed);
}
