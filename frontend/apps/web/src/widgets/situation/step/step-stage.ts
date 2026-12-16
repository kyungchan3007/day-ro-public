/**
 * 상황입력 단계 이동(F, SDD D-20 · D-52) — 앞 단계 기억과 방향 계산.
 *
 * 단계마다 화면 컴포넌트가 통째로 바뀌므로(시간 · 지역 · 목적) 앞 단계 번호를 모듈에 기억해 둔다.
 * 코스 만들기 흐름을 벗어나거나(로딩 · 결과 · 다른 화면) 새로 열면 지운다 → 다음 단계 화면은 "첫 진입".
 */

/** 다음 내용이 들어오는 방향. next = 아래에서(다음 · 첫 진입), prev = 위에서(이전), none = 그대로(같은 단계 다시 그림). */
export type StepDirection = "next" | "prev" | "none";

export interface StepEntry {
  direction: StepDirection;
  /** 진행 막대 · n/3 이 출발할 단계 번호. 0 이면 빈 막대에서. */
  fromProgress: number;
}

let lastStep: number | null = null;

/** 마지막으로 그려진 단계 번호(없으면 null). */
export function readLastStep(): number | null {
  return lastStep;
}

export function writeLastStep(step: number): void {
  lastStep = step;
}

/** 코스 만들기 단계 밖으로 나가면 지운다. */
export function resetLastStep(): void {
  lastStep = null;
}

/**
 * 이번 단계 화면이 어떻게 들어올지.
 * - 첫 진입(앞 단계 없음): 아래에서 펴짐. 진행 막대는 1단계면 0 → 1/3(2026-12-12 사용자 확정), 그 밖(로그인 뒤 복귀 #181 · 새로 고침)은 그 자리에 고정 — 단계 건너뛰기 애니메이션 없음
 * - 다음 단계: 아래에서, 이전 단계: 위에서. 막대 · n/3 은 앞 단계에서 이어서
 * @param step 이번 단계 번호(1부터).
 * @param last 앞에 그려진 단계 번호.
 */
export function getStepEntry(step: number, last: number | null): StepEntry {
  if (last === null) return { direction: "next", fromProgress: step === 1 ? 0 : step };
  if (last === step) return { direction: "none", fromProgress: step };
  return { direction: step > last ? "next" : "prev", fromProgress: last };
}
