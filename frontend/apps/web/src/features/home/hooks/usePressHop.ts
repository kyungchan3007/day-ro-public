"use client";

import { useEffect, useRef, useState } from "react";

/** 뜀(460ms, --duration-hop)이 끝난 뒤 끄는 시간. 동작 줄이기 · 터치 취소로 animationend 가 안 와도 꺼진다. */
const HOP_RESET_MS = 500;

/**
 * 누르는 순간 3D 아이콘을 한 번 뛰게 한다(모션 규칙 D "3D 아이콘 한 번 살짝 뛰며 기울었다 제자리").
 * 홈 목적 카드는 고르기가 아니라 바로 이동하는 링크라, 손가락이 닿는 순간(pointerdown) · 키보드 Enter 에 켠다.
 * 시간이 지나면 끄고, 다시 누르면 또 뛴다. 동작 줄이기면 CSS 가 움직임을 없앤다.
 * @returns 링크에 펼칠 `data-selected` · 이벤트.
 */
export function usePressHop() {
  const [hopping, setHopping] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  const start = () => {
    clearTimeout(timer.current);
    setHopping(true);
    timer.current = setTimeout(() => setHopping(false), HOP_RESET_MS);
  };

  return {
    "data-selected": hopping ? "true" : undefined,
    onPointerDown: start,
    onKeyDown: (event: { key: string }) => {
      if (event.key === "Enter") start();
    },
  } as const;
}
