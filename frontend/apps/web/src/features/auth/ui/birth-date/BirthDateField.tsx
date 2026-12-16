"use client";

import { useId, type ReactNode } from "react";

import { authStatic } from "@/shared/static/auth";
import { motionClass, motionOrder } from "@/shared/ui/motion";
import { ChevronDownIcon, cn } from "@dayro/ui";

import { useBirthDateOptions } from "../../hooks/birth-date/useBirthDateOptions";
import { useBirthDatePartList } from "../../hooks/birth-date/useBirthDatePartList";
import type { UseBirthDateInputResult } from "../../hooks/birth-date/useBirthDateInput";
import { blockNonDigit } from "../../lib/birth-date-input";
import { BIRTH_DATE_FIELD, type BirthDatePart } from "../../model/birth-date";

export interface BirthDateFieldProps {
  /** `useBirthDateInput` 결과(상태는 폼 쪽 훅이 가진다). */
  birthDate: UseBirthDateInputResult;
  /** 칸 아래 도움말(가입 확인 · 기존 회원 화면 문구가 다르다). 없으면 그리지 않는다(둘러보기 생년월일 단계). */
  help?: ReactNode;
  /** 입력 안내 대신 보여 줄 서버 오류 문구(입력을 바꾸면 폼 쪽이 지운다). */
  serverError?: string | null;
  /** legend("생년월일")를 화면에서 숨긴다(화면낭독기는 읽음). 제목이 이미 생년월일을 묻는 화면에서 쓴다. */
  legendHidden?: boolean;
  className?: string;
  /** 도움말 등장 순서(70ms 단위, 시안 26 가입 확인: 칸 뒤 70ms). 없으면 움직이지 않는다. */
  helpMotionOrder?: number;
}

/**
 * 생년월일 연 · 월 · 일 세 칸 (features/auth 조각, 2026-12-05). 세로로 한 줄씩 쌓고 칸 안 왼쪽에 짧은 라벨을 둔다(시안 D).
 * 칸마다 목록에서 고르거나 직접 입력하고, 숫자 말고는 남지 않는다(거르기는 `useBirthDateInput`).
 * 가입 확인 · 기존 회원 생년월일 화면이 함께 쓴다. 칸 이름(`birthYear` · `birthMonth` · `birthDay`)으로 폼에 그대로 실린다.
 */
export function BirthDateField({
  birthDate,
  help,
  serverError,
  legendHidden = false,
  className,
  helpMotionOrder,
}: BirthDateFieldProps) {
  const copy = authStatic.birthDate;
  const legendId = useId();
  const helpId = useId();
  const errorId = useId();
  const { parts, issue, blurGroup } = birthDate;

  const message = issue ? copy.errors[issue] : (serverError ?? null);
  const describedBy = [message ? errorId : null, help ? helpId : null].filter(Boolean).join(" ") || undefined;

  const { years, months, days } = useBirthDateOptions(parts.year, parts.month);

  return (
    <fieldset className={className} onBlur={blurGroup}>
      <legend id={legendId} className={legendHidden ? "sr-only" : "block text-control font-bold text-text-strong"}>
        {copy.legend}
      </legend>
      <div className={cn("flex flex-col gap-2", !legendHidden && "mt-2")}>
        <BirthDatePartInput part="year" options={years} birthDate={birthDate} invalid={message !== null} describedBy={describedBy} />
        <BirthDatePartInput part="month" options={months} birthDate={birthDate} invalid={message !== null} describedBy={describedBy} />
        <BirthDatePartInput part="day" options={days} birthDate={birthDate} invalid={message !== null} describedBy={describedBy} />
      </div>
      {/* 입력하면서 바뀌는 안내를 화면낭독기도 읽는다(버튼이 꺼진 이유). 알림 영역은 늘 두고 안쪽만 바꾼다. */}
      <div aria-live="polite">
        {message ? (
          <p id={errorId} className="mt-1.5 text-control leading-5 text-danger-strong">
            {message}
          </p>
        ) : null}
      </div>
      {help ? (
        <p
          id={helpId}
          className={cn("mt-1.5 text-control leading-5 text-text-muted", helpMotionOrder !== undefined && motionClass.softIn)}
          style={helpMotionOrder !== undefined ? motionOrder(helpMotionOrder) : undefined}
        >
          {help}
        </p>
      ) : null}
    </fieldset>
  );
}

interface BirthDatePartInputProps {
  part: BirthDatePart;
  options: readonly string[];
  birthDate: UseBirthDateInputResult;
  invalid: boolean;
  describedBy: string | undefined;
}

/** 생년월일 한 칸: 직접 입력 + 펼침 목록(combobox). */
function BirthDatePartInput({ part, options, birthDate, invalid, describedBy }: BirthDatePartInputProps) {
  const copy = authStatic.birthDate.parts[part];
  const value = birthDate.parts[part];
  const inputId = useId();
  const { listRef, ...list } = useBirthDatePartList({
    part,
    options,
    value,
    onSelect: (option) => birthDate.select(part, option),
  });

  return (
    <div className="relative">
      {/* 보이는 짧은 라벨. 화면낭독기 이름은 칸의 aria-label 이 맡고, 누르면 칸으로 포커스가 간다. */}
      <label
        htmlFor={inputId}
        aria-hidden="true"
        className="absolute inset-y-0 left-0 flex w-14 items-center pl-3.5 text-control text-text-muted"
      >
        {copy.short}
      </label>
      <input
        ref={birthDate.inputRefs[part]}
        id={inputId}
        name={BIRTH_DATE_FIELD[part]}
        type="text"
        inputMode="numeric"
        pattern="[0-9]*"
        autoComplete="off"
        placeholder={copy.placeholder}
        aria-label={copy.label}
        role="combobox"
        aria-autocomplete="list"
        aria-expanded={list.open}
        aria-controls={list.listId}
        aria-activedescendant={list.open && list.activeIndex >= 0 ? list.optionId(list.activeIndex) : undefined}
        aria-invalid={invalid || undefined}
        aria-describedby={describedBy}
        onBeforeInput={blockNonDigit}
        onChange={(event) => birthDate.change(part, event.currentTarget)}
        onCompositionEnd={(event) => birthDate.change(part, event.currentTarget)}
        onClick={list.openList}
        onKeyDown={list.onKeyDown}
        onBlur={list.close}
        className={cn(
          "block min-h-12 w-full rounded-md border bg-surface pl-14 pr-10 text-body text-text-strong placeholder:text-text-disabled focus:outline-none focus:ring-2 focus:ring-primary/30",
          invalid ? "border-danger" : list.open ? "border-primary" : "border-border-strong",
        )}
      />
      {/* 포인터 전용 보조 버튼 — 키보드는 칸에서 ↓ 로 연다. 누르는 동안 칸 포커스를 잃지 않게 한다. */}
      <button
        type="button"
        tabIndex={-1}
        aria-label={`${copy.label} ${authStatic.birthDate.openListLabel}`}
        onMouseDown={(event) => event.preventDefault()}
        onClick={(event) => {
          (event.currentTarget.previousElementSibling as HTMLInputElement | null)?.focus();
          list.toggle();
        }}
        className="absolute inset-y-0 right-0 flex w-10 items-center justify-center text-text-muted"
      >
        <ChevronDownIcon size={16} className={cn("transition-transform", list.open && "rotate-180")} />
      </button>
      {list.open ? (
        <ul
          ref={listRef}
          id={list.listId}
          role="listbox"
          aria-label={copy.label}
          className="absolute left-0 right-0 top-[calc(100%+4px)] z-(--z-dropdown) max-h-56 overflow-y-auto rounded-md border border-border bg-surface py-1 shadow-lg"
        >
          {list.options.map((option, index) => (
            <li
              key={option}
              id={list.optionId(index)}
              role="option"
              aria-selected={index === list.activeIndex}
              onMouseDown={(event) => event.preventDefault()}
              onMouseEnter={() => list.setHighlight(index)}
              onClick={() => list.choose(index)}
              className={cn(
                "flex min-h-11 cursor-pointer items-center px-3 text-body",
                index === list.activeIndex ? "bg-primary-surface" : "bg-transparent",
                option === value || option === value.padStart(2, "0") ? "font-bold text-primary" : "text-text-strong",
              )}
            >
              {option}
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
