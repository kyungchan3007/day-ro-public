"use client";

import { useEffect, useState } from "react";

import { useIsClient } from "@dayro/ui/hooks";

import { usePrefersReducedMotion } from "./usePrefersReducedMotion";

/** --duration-count 와 같은 값(700ms). rAF 계산이라 CSS 변수를 못 읽어 숫자로 둔다. */
export const COUNT_UP_MS = 700;

/** 감속 곡선(--ease-out-soft 근사). 0~1 → 0~1. */
export function easeOutSoft(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

/** 카운트업 중 t(0~1) 시점에 보일 정수. */
export function countUpValue(target: number, t: number): number {
  return Math.round(target * easeOutSoft(Math.min(Math.max(t, 0), 1)));
}

export interface RollingNumberState {
  /** 지금 보일 값. */
  display: number;
  /** 값이 바뀔 때마다 달라짐 → 굴림 애니메이션을 다시 걸 key. */
  rollKey: number;
  /** 처음 등장을 카운트업으로 하는지. false 면 처음 등장도 CSS 굴림 한 번(서버 렌더 · 동작 줄이기). */
  countsUp: boolean;
  /** 바로 전 값보다 작아졌는지 — 작아지면 위에서 내려온다(모션 규칙 C "줄면 아래로"). */
  down: boolean;
}

interface InnerState {
  display: number;
  rollKey: number;
  target: number;
  /** 카운트업 진행 중. 값 변경 · 동작 줄이기 · 끝나면 false 가 되고 다시 켜지지 않는다. */
  counting: boolean;
  down: boolean;
}

/** 카운트업 한 프레임: 진행 중일 때만 그 시점 값으로, 끝나면 멈춘다. */
export function countUpStep(state: InnerState, t: number): InnerState {
  if (!state.counting) return state;
  return { ...state, display: countUpValue(state.target, t), counting: t < 1 };
}

/**
 * 숫자 카운트업 · 굴림 (D-17).
 * - 클라이언트에서 새로 나타난 숫자: 첫 그림부터 0, 700ms 동안 value 까지 카운트업
 * - 서버에서 그려진 숫자(하이드레이션): 이미 끝 값이 보이므로 0 으로 되돌리지 않는다 → 첫 그림부터 CSS 굴림
 * - 카운트업 중 값이 바뀌면 카운트업을 끝내고 새 값으로 굴림
 * - 동작 줄이기면 카운트업 없이 끝 값(진행 중에 켜져도 끝 값으로 끝냄), 굴림은 CSS 가 끈다
 */
export function useRollingNumber(value: number, options: { countUp?: boolean } = {}): RollingNumberState {
  const reduced = usePrefersReducedMotion();
  const isClient = useIsClient();
  // 첫 렌더 기준: 클라이언트에서 새로 그려지고 동작 줄이기가 아니면 카운트업.
  // countUp: false 면 처음부터 끝 값(남은 횟수처럼 바뀔 때만 굴리는 숫자, 모션 규칙 C).
  const [countsUp] = useState(isClient && !reduced && options.countUp !== false);
  const [state, setState] = useState<InnerState>(() => ({
    display: countsUp ? 0 : value,
    rollKey: 0,
    target: value,
    counting: countsUp,
    down: false,
  }));

  // 렌더 중 상태 조정(이전 값 기준): 값이 바뀌면 카운트업을 끝내고 새 값 + 굴림.
  if (value !== state.target) {
    setState({ display: value, rollKey: state.rollKey + 1, target: value, counting: false, down: value < state.target });
  } else if (reduced && state.counting) {
    setState({ ...state, display: state.target, counting: false });
  }

  useEffect(() => {
    if (!state.counting) return;
    let frame = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const t = (now - start) / COUNT_UP_MS;
      setState((s) => countUpStep(s, t));
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    // 진행이 끝나거나(값 변경 · 동작 줄이기 포함) 화면에서 빠지면 취소. StrictMode 재실행이면 처음부터 다시 센다.
    return () => cancelAnimationFrame(frame);
  }, [state.counting]);

  return { display: state.display, rollKey: state.rollKey, countsUp, down: state.down };
}
