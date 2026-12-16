"use client";

import { useCallback, useRef, useState } from "react";

export type ActionHoldResult<T> =
  | { status: "done"; value: T }
  | { status: "failed"; error: unknown }
  /** 앞 동작이 아직 잠겨 있어 이번 동작은 실행하지 않았다. */
  | { status: "skipped" };

export interface ActionHoldRunOptions {
  /** 성공 뒤에도 잠근 채 둔다(화면 전환이 이어질 때). 푸는 건 release(). */
  keepHeld?: boolean;
}

export interface UseActionHoldResult {
  /** 잠겨 있는지 — 버튼 비활성 · "보내는 중" 표시용. */
  held: boolean;
  /** 잠겨 있지 않으면 잠그고 동작을 실행한다. 잠겨 있으면 실행하지 않고 skipped. 실패하면 늘 푼다. */
  run: <T>(action: () => T | Promise<T>, options?: ActionHoldRunOptions) => Promise<ActionHoldResult<T>>;
  /** 잠금을 푼다. */
  release: () => void;
}

/**
 * 버튼 연타 막기(hold) — 누르는 순간 ref 로 잠가 같은 틱의 두 번째 클릭도 건너뛴다.
 * 상태값만으로 막으면 다시 그려지기 전 연타가 통과하므로 ref 와 상태를 함께 둔다.
 */
export function useActionHold(): UseActionHoldResult {
  const heldRef = useRef(false);
  const [held, setHeld] = useState(false);

  const release = useCallback(() => {
    heldRef.current = false;
    setHeld(false);
  }, []);

  const run = useCallback(
    async <T,>(action: () => T | Promise<T>, options: ActionHoldRunOptions = {}): Promise<ActionHoldResult<T>> => {
      if (heldRef.current) {
        return { status: "skipped" };
      }
      heldRef.current = true;
      setHeld(true);
      try {
        const value = await action();
        if (!options.keepHeld) release();
        return { status: "done", value };
      } catch (error) {
        release();
        return { status: "failed", error };
      }
    },
    [release],
  );

  return { held, run, release };
}
