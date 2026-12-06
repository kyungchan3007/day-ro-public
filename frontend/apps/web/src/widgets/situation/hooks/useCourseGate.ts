"use client";

import { useEffect, useRef, useState } from "react";

import { requestAuthSession } from "@/features/auth";

import { decideCourseGate, readBirthYearSkipped } from "./course-gate";

export interface UseCourseGateOptions {
  /** 확인 단계 화면이고 흐름 복원이 끝났을 때만 true. */
  active: boolean;
  /** 확인 단계 스냅샷 키. 바뀌면(로그인에서 돌아옴 · 새로고침) 다시 판단한다. */
  rev?: string;
  /** 비로그인 — 흐름을 맡기고 로그인으로 보낸다. */
  onLogin: () => void;
  /** 바로 코스 생성(로딩)으로 간다. */
  onProceed: () => void;
  /** 세션을 확인하지 못함(네트워크 · 서버 오류). */
  onFailed: () => void;
}

/**
 * 코스 생성 전 확인 단계 훅 (widgets/situation, 2026-12-05).
 * 들어올 때마다 BFF `/api/auth/me` 로 세션을 다시 확인한다 — 만료된 access 는 여기서 갱신돼 바로 이어지는 생성 요청에 실린다.
 * 로그인 · 진행은 콜백으로 넘기고, 생년월일을 물어야 할 때만 화면 상태를 돌려준다.
 * @returns `checking`(판단 중) 또는 `birth_year`(생년월일 화면).
 */
export function useCourseGate({ active, rev, onLogin, onProceed, onFailed }: UseCourseGateOptions) {
  const [birthYearRev, setBirthYearRev] = useState<string | null>(null);
  // 콜백은 매 렌더 새로 만들어지므로 최신 값만 참조하고, 판단은 rev 단위로 한 번만 한다.
  const callbacks = useRef({ onLogin, onProceed, onFailed });
  useEffect(() => {
    callbacks.current = { onLogin, onProceed, onFailed };
  });

  useEffect(() => {
    if (!active || !rev) return;
    let cancelled = false;
    requestAuthSession()
      .then((session) => {
        if (cancelled) return;
        const decision = decideCourseGate(session, readBirthYearSkipped());
        if (decision === "login") callbacks.current.onLogin();
        else if (decision === "proceed") callbacks.current.onProceed();
        else setBirthYearRev(rev);
      })
      .catch(() => {
        if (!cancelled) callbacks.current.onFailed();
      });
    return () => {
      cancelled = true;
    };
  }, [active, rev]);

  return { phase: active && rev && birthYearRev === rev ? ("birth_year" as const) : ("checking" as const) };
}
