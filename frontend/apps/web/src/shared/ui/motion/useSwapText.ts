"use client";

import { useState } from "react";

/** 겹친 글자 하나의 상태: 지금 보임 · 방금 위로 사라짐 · 아래에서 기다림. */
export type SwapState = "in" | "out" | "idle";

interface SwapMemo {
  active: string | null;
  previous: string | null;
}

/**
 * 글자 바뀜(모션 규칙 B) 상태. 지금 글자와 바로 앞 글자를 기억해 각 글자 칸의 상태를 돌려준다.
 * @param activeKey 지금 보일 글자의 키. null 이면 아무것도 안 보임(예: 아직 안 고른 값).
 */
export function useSwapText(activeKey: string | null): (key: string) => SwapState {
  const [memo, setMemo] = useState<SwapMemo>({ active: activeKey, previous: null });
  // 렌더 중 상태 조정(이전 값 기준): 바뀌면 앞 글자를 "위로 사라짐"으로 남긴다.
  if (memo.active !== activeKey) {
    setMemo({ active: activeKey, previous: memo.active });
  }
  return (key) => (key === memo.active ? "in" : key === memo.previous ? "out" : "idle");
}
