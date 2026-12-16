"use client";

import { useCallback, useMemo, useRef, useState, type FocusEvent } from "react";

import type { BirthDateStatus } from "../../model/age-check";
import {
  EMPTY_BIRTH_DATE_PARTS,
  checkBirthDateParts,
  sanitizeBirthDatePart,
  shouldAdvanceBirthDatePart,
  toBirthDateValue,
  type BirthDatePart,
  type BirthDateParts,
} from "../../model/birth-date";

const NEXT_PART: Record<BirthDatePart, BirthDatePart | null> = { year: "month", month: "day", day: null };

export interface UseBirthDateInputOptions {
  /** 사용자가 값을 바꿀 때마다(서버가 돌려보낸 오류를 지우는 데 쓴다). */
  onEdit?: () => void;
}

export interface UseBirthDateInputResult {
  /** 지금 세 칸 값(화면 목록 · 상태 계산용 사본 — 실제 값은 input 이 가진다). */
  parts: BirthDateParts;
  status: BirthDateStatus;
  /**
   * 칸 아래에 바로 보일 안내 상태. 없으면 null.
   * 세 칸을 다 쓰면 없는 날짜 · 미래 날짜를 바로, 비었거나 덜 썼으면 생년월일 묶음을 벗어난 뒤(또는 제출 시도) 알린다.
   */
  issue: Exclude<BirthDateStatus, "ok"> | null;
  /** 서버로 보낼 `YYYY-MM-DD`. 덜 썼으면 null. */
  value: string | null;
  /** 칸 input 에 붙일 ref 콜백. 붙는 순간(하이드레이션 직후) 이미 입력된 값도 읽어 반영한다. */
  inputRefs: Record<BirthDatePart, (element: HTMLInputElement | null) => void>;
  /** 직접 입력 · 붙여넣기 · 한글 조합 끝: 숫자만 남기고 칸 길이로 자른 뒤, 다 쓰면 다음 칸으로. */
  change: (part: BirthDatePart, element: HTMLInputElement) => void;
  /** 목록에서 고름: 값을 넣고 다음 칸으로. */
  select: (part: BirthDatePart, value: string) => void;
  /** 생년월일 묶음(fieldset)에서 포커스가 밖으로 나갈 때. */
  blurGroup: (event: FocusEvent<HTMLElement>) => void;
  /** 제출 시도처럼 덜 쓴 상태도 바로 알려야 할 때. */
  touch: () => void;
}

/**
 * 생년월일 연 · 월 · 일 세 칸 입력 상태 훅 (2026-12-05).
 *
 * 값은 React state 가 아니라 input 이 가진다(uncontrolled) — 하이드레이션 전에 입력한 값이 덮이지 않고,
 * JS 가 없어도 세 칸이 그대로 폼으로 제출된다. 훅은 숫자만 남기기 · 다음 칸 이동 · 실시간 검사만 맡는다.
 * 숫자 거르기는 화면(키보드 · inputMode)에 기대지 않고 여기서 한다: 값이 바뀔 때마다 input 값을 다시 쓴다.
 */
export function useBirthDateInput({ onEdit }: UseBirthDateInputOptions = {}): UseBirthDateInputResult {
  const elements = useRef<Record<BirthDatePart, HTMLInputElement | null>>({ year: null, month: null, day: null });
  const [parts, setParts] = useState<BirthDateParts>(EMPTY_BIRTH_DATE_PARTS);
  // 비었거나 덜 쓴 상태는 묶음을 벗어나거나 세 칸을 다 쓴 뒤부터 알린다(쓰는 도중엔 조용히).
  const [touched, setTouched] = useState(false);

  // 이벤트 처리 중 최신 값을 읽기 위한 사본(렌더 사이에 여러 칸이 바뀌어도 덮이지 않게).
  const latest = useRef<BirthDateParts>(EMPTY_BIRTH_DATE_PARTS);

  const commit = useCallback((part: BirthDatePart, value: string): BirthDateParts => {
    if (latest.current[part] === value) return latest.current;
    latest.current = { ...latest.current, [part]: value };
    setParts(latest.current);
    return latest.current;
  }, []);

  /** 세 칸을 다 쓴 순간부터는 없는 날짜 · 미래 날짜를 바로 알린다. */
  const touchIfComplete = useCallback((next: BirthDateParts) => {
    const status = checkBirthDateParts(next);
    if (status !== "empty" && status !== "incomplete") setTouched(true);
  }, []);

  /** 칸이 붙을 때(하이드레이션 직후 포함) 이미 입력된 값을 숫자만 남겨 반영한다. */
  const attach = useCallback(
    (part: BirthDatePart, element: HTMLInputElement | null) => {
      elements.current[part] = element;
      if (!element) return;
      const clean = sanitizeBirthDatePart(part, element.value);
      if (element.value !== clean) element.value = clean;
      commit(part, clean);
    },
    [commit],
  );
  // 칸마다 ref 콜백을 한 번만 만든다(매 렌더 새 콜백이면 React 가 붙였다 떼기를 반복한다).
  const yearRef = useCallback((element: HTMLInputElement | null) => attach("year", element), [attach]);
  const monthRef = useCallback((element: HTMLInputElement | null) => attach("month", element), [attach]);
  const dayRef = useCallback((element: HTMLInputElement | null) => attach("day", element), [attach]);

  const focusNext = useCallback((part: BirthDatePart) => {
    const next = NEXT_PART[part];
    if (next) elements.current[next]?.focus();
  }, []);

  const change = useCallback(
    (part: BirthDatePart, element: HTMLInputElement) => {
      const before = latest.current[part];
      const clean = sanitizeBirthDatePart(part, element.value);
      if (element.value !== clean) element.value = clean;
      touchIfComplete(commit(part, clean));
      onEdit?.();
      // 지울 때는 넘기지 않는다(늘어났을 때만).
      if (clean.length > before.length && shouldAdvanceBirthDatePart(part, clean)) focusNext(part);
    },
    [commit, focusNext, onEdit, touchIfComplete],
  );

  const select = useCallback(
    (part: BirthDatePart, value: string) => {
      const element = elements.current[part];
      const clean = sanitizeBirthDatePart(part, value);
      if (element) element.value = clean;
      touchIfComplete(commit(part, clean));
      onEdit?.();
      focusNext(part);
    },
    [commit, focusNext, onEdit, touchIfComplete],
  );

  const blurGroup = useCallback((event: FocusEvent<HTMLElement>) => {
    const next = event.relatedTarget;
    if (!(next instanceof Node) || !event.currentTarget.contains(next)) setTouched(true);
  }, []);

  const touch = useCallback(() => setTouched(true), []);

  const status = useMemo(() => checkBirthDateParts(parts), [parts]);
  const issue =
    status === "ok" || (!touched && (status === "empty" || status === "incomplete")) ? null : status;

  return {
    parts,
    status,
    issue,
    value: toBirthDateValue(parts),
    inputRefs: { year: yearRef, month: monthRef, day: dayRef },
    change,
    select,
    blurGroup,
    touch,
  };
}
