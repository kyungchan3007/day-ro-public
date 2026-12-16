"use client";

import type { CSSProperties, ReactNode } from "react";

import { cn } from "@dayro/ui";

import styles from "./css/Motion.module.css";
import { useSwapText } from "./useSwapText";

export interface SwapTextItem {
  key: string;
  content: ReactNode;
}

export interface SwapTextProps {
  /** 바뀔 수 있는 글자 전부. 한 칸에 겹쳐 가장 긴 것만큼 자리를 잡는다. */
  items: readonly SwapTextItem[];
  /** 지금 보일 글자의 키. null 이면 빈칸. */
  activeKey: string | null;
  /** 움직이는 거리(CSS 길이). 기본 글자 한 줄(100%). 여러 줄 묶음은 짧게(예: "8px"). */
  distance?: string;
  className?: string;
}

/**
 * 글자 바뀜 (모션 규칙 B): 옛 글자는 위로 사라지고 새 글자는 아래서 올라온다(240ms 감속).
 * 3단계 고른 조건 상자의 목적 값 · 만드는 중 완성 제목. 보이는 칸만 읽기 프로그램에 읽힌다.
 */
export function SwapText({ items, activeKey, distance, className }: SwapTextProps) {
  const stateOf = useSwapText(activeKey);
  const style = distance ? ({ "--swap-distance": distance } as CSSProperties) : undefined;
  return (
    <span className={cn(styles.swap, className)} style={style}>
      {items.map((item) => {
        const state = stateOf(item.key);
        return (
          <span key={item.key} data-swap={state} aria-hidden={state === "in" ? undefined : true}>
            {item.content}
          </span>
        );
      })}
    </span>
  );
}
