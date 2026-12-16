"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";

import { getStepEntry, readLastStep, resetLastStep, writeLastStep, type StepEntry } from "./step-stage";
import { playStepGhost, stashStepGhost } from "./step-ghost";
import styles from "./css/StepStage.module.css";

export interface StepStage extends StepEntry {
  /** 단계 내용 칸에 붙이는 callback ref — 다음 단계로 바뀔 때 이 칸을 복사해 사라지게 한다. */
  attach: (node: HTMLDivElement | null) => void;
  /** 단계 내용 칸 class(들어오는 방향 모션). */
  className: string;
}

/**
 * 단계 이동(F, D-20 · D-52): 이번 단계 내용이 들어올 방향 · 진행 막대 출발점, 앞 단계 내용 사라짐.
 * 헤더 · 하단 버튼은 그대로 두고(새 화면도 같은 자리) 본문 내용만 움직인다.
 * @param step 이번 단계 번호(1부터).
 */
export function useStepStage(step: number): StepStage {
  const nodeRef = useRef<HTMLDivElement | null>(null);
  const attach = useCallback((node: HTMLDivElement | null) => {
    nodeRef.current = node;
  }, []);
  const [owner] = useState(() => ({}));
  // 첫 그림 기준으로 한 번만 정한다(같은 화면이 다시 그려져도 방향이 바뀌지 않게).
  const [entry] = useState(() => getStepEntry(step, readLastStep()));

  useLayoutEffect(() => {
    writeLastStep(step);
    playStepGhost(owner, entry.direction);
    const node = nodeRef.current;
    // 다음 단계로 바뀌어 이 화면이 지워지기 직전: 내용을 복사해 둔다(같은 커밋의 새 단계가 띄운다).
    return () => {
      if (node) stashStepGhost(owner, node);
    };
  }, [owner, entry.direction, step]);

  const className =
    entry.direction === "next" ? styles.enterNext : entry.direction === "prev" ? styles.enterPrev : "";
  return { ...entry, attach, className: `${styles.stage} ${className}`.trim() };
}

/**
 * 코스 만들기 흐름 안에서 단계 화면(시간 · 지역 · 목적)이 아닐 때 · 흐름을 떠날 때 앞 단계 기억을 지운다.
 * → 로딩에서 "조건 다시 고르기"로 돌아오거나 홈에서 다시 들어오면 첫 진입으로 본다.
 * @param onStep 지금 단계 화면인지.
 */
export function useStepStageSession(onStep: boolean): void {
  useEffect(() => {
    if (!onStep) resetLastStep();
  }, [onStep]);
  useEffect(() => resetLastStep, []);
}
