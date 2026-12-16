"use client";

import { useEffect, useState, type AnimationEvent } from "react";

/** 닫힘 애니메이션(0.24초, 모션 규칙 G)이 끝나지 않아도 이 시간 뒤엔 치운다. */
const EXIT_FALLBACK_MS = 400;

/**
 * 시트를 닫힘 애니메이션이 끝날 때까지 그려 둘지. 열리면 바로 true(렌더 중 갱신 — 이전 값에서 파생).
 * 애니메이션 끝 이벤트가 오지 않는 경우(백그라운드 탭 등)를 대비해 시간이 지나면 치운다.
 * @param open 시트 열림.
 */
export function useSheetPresence(open: boolean) {
  const [present, setPresent] = useState(open);
  if (open && !present) setPresent(true);
  const closing = !open && present;

  useEffect(() => {
    if (!closing) return;
    const timer = setTimeout(() => setPresent(false), EXIT_FALLBACK_MS);
    return () => clearTimeout(timer);
  }, [closing]);

  const handleAnimationEnd = (event: AnimationEvent<HTMLDivElement>) => {
    if (closing && event.target === event.currentTarget) setPresent(false);
  };

  return { present, closing, handleAnimationEnd };
}
