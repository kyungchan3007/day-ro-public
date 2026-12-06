"use client";

import { useCallback, useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from "react";

import { BIRTH_DATE_PART_LENGTH, filterBirthDateOptions, type BirthDatePart } from "../../model/birth-date";

export interface UseBirthDatePartListOptions {
  part: BirthDatePart;
  /** 이 칸의 전체 항목. 쓰는 도중에는 입력한 숫자로 좁힌다. */
  options: readonly string[];
  /** 지금 칸 값 — 목록을 열 때 이 항목에 먼저 맞춘다. */
  value: string;
  onSelect: (value: string) => void;
}

/**
 * 생년월일 한 칸의 펼침 목록 상태 (combobox, 2026-12-05).
 * 포커스는 늘 input 에 두고, 고를 항목은 `aria-activedescendant` 로 알린다(직접 입력과 고르기를 함께 하기 위함).
 * - ↓ 열기 · 다음, ↑ 이전, Enter 고르기(열려 있고 고른 항목이 있을 때만 — 아니면 폼 제출), Esc · 칸 벗어남 닫기
 */
export function useBirthDatePartList({ part, options: allOptions, value, onSelect }: UseBirthDatePartListOptions) {
  const listId = useId();
  // 펼침 목록 요소(키보드로 옮긴 항목을 보이게 스크롤할 때 쓴다).
  const listRef = useRef<HTMLUListElement>(null);
  // 쓰는 도중에만 입력한 숫자로 좁힌다. 다 쓴 칸을 다시 열면 전체 목록에서 지금 값에 맞춘다.
  const options = useMemo(
    () => filterBirthDateOptions(allOptions, value.length >= BIRTH_DATE_PART_LENGTH[part] ? "" : value),
    [allOptions, part, value],
  );
  const [open, setOpen] = useState(false);
  const [highlight, setHighlight] = useState(-1);

  const optionId = (index: number) => `${listId}-${index}`;

  const openList = useCallback(() => {
    setHighlight(Math.max(options.findIndex((option) => option === value || option === value.padStart(2, "0")), -1));
    setOpen(true);
  }, [options, value]);

  const close = useCallback(() => {
    setOpen(false);
    setHighlight(-1);
  }, []);

  const toggle = useCallback(() => (open ? close() : openList()), [close, open, openList]);

  const choose = useCallback(
    (index: number) => {
      const option = options[index];
      if (option === undefined) return;
      onSelect(option);
      close();
    },
    [close, onSelect, options],
  );

  const onKeyDown = useCallback(
    (event: KeyboardEvent<HTMLInputElement>) => {
      if (event.nativeEvent.isComposing) return;
      if (event.key === "ArrowDown") {
        event.preventDefault();
        if (!open) openList();
        else setHighlight((index) => Math.min(index + 1, options.length - 1));
      } else if (event.key === "ArrowUp") {
        event.preventDefault();
        if (open) setHighlight((index) => Math.max(index - 1, 0));
      } else if (event.key === "Enter" && open && highlight >= 0) {
        event.preventDefault();
        choose(highlight);
      } else if (event.key === "Escape" && open) {
        event.preventDefault();
        close();
      }
    },
    [choose, close, highlight, open, openList, options.length],
  );

  // 입력으로 목록이 줄면 고른 위치가 범위를 벗어나지 않게 한다.
  const activeIndex = highlight < options.length ? highlight : -1;

  // 키보드로 옮긴 항목이 보이게 목록을 스크롤한다.
  useEffect(() => {
    if (!open || activeIndex < 0) return;
    listRef.current?.querySelector(`#${CSS.escape(`${listId}-${activeIndex}`)}`)?.scrollIntoView({ block: "nearest" });
  }, [activeIndex, listId, open]);

  return {
    listId,
    listRef,
    /** 지금 보여 줄 항목(입력한 숫자로 걸러진 목록). */
    options,
    open: open && options.length > 0,
    activeIndex,
    optionId,
    openList,
    close,
    toggle,
    choose,
    setHighlight,
    onKeyDown,
  };
}
