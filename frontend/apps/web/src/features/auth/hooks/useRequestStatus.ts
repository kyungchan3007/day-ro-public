"use client";

import { useCallback, useState } from "react";

import { useActionHold } from "@/shared/lib/useActionHold";

export interface RunOptions {
  /** 성공 뒤에도 보내는 중 상태를 유지한다(화면 전환이 이어져 버튼을 잠가 둘 때). */
  keepPendingOnSuccess?: boolean;
}

export interface UseRequestStatusResult {
  pending: boolean;
  /** 직전 요청 실패 여부. 화면 문구는 UI(static)가 고른다. */
  error: boolean;
  reset: () => void;
  /** 요청을 보내고 성공 여부를 돌려준다. 실패하면 error 를 켜고 pending 을 푼다. 보내는 중에 다시 부르면 보내지 않고 false. */
  run: (request: () => Promise<void> | void, options?: RunOptions) => Promise<boolean>;
}

/**
 * 버튼 하나로 보내는 요청의 진행 · 실패 상태 (features/auth 공통 — 로그아웃 · 회원탈퇴).
 * 연타 막기는 공통 hold(`useActionHold`)가 맡고, 여기서는 실패 표시만 더한다(2026-12-16).
 */
export function useRequestStatus(): UseRequestStatusResult {
  const { held: pending, run: runHeld } = useActionHold();
  const [error, setError] = useState(false);

  const reset = useCallback(() => setError(false), []);

  const run = useCallback(
    async (request: () => Promise<void> | void, options: RunOptions = {}) => {
      const result = await runHeld(
        async () => {
          setError(false);
          await request();
        },
        { keepHeld: options.keepPendingOnSuccess },
      );
      if (result.status === "failed") {
        setError(true);
      }
      return result.status === "done";
    },
    [runHeld],
  );

  return { pending, error, reset, run };
}
