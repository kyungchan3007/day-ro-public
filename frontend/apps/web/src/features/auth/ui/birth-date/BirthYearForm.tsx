"use client";

import { authStatic } from "@/shared/static/auth";

import type { UseBirthYearFormResult } from "../../hooks/birth-date/useBirthYearForm";
import { BirthDateField } from "./BirthDateField";
import { failureMessageFor } from "@/shared/api/network-failure";

export interface BirthYearFormProps {
  /** 화면 하단 버튼이 `form` 속성으로 이 폼을 제출한다. */
  id: string;
  form: UseBirthYearFormResult;
  className?: string;
}

/**
 * 기존 회원 생년월일 입력 폼 (features/auth 조각, 백엔드 #458 · 2026-12-05 시안).
 * 칸과 안내만 그리고, 제출 · 건너뛰기 버튼 배치는 화면 조합(widgets)이 맡는다.
 */
export function BirthYearForm({ id, form, className }: BirthYearFormProps) {
  const copy = authStatic.birthYear;
  const { error } = form;

  return (
    <form id={id} noValidate autoComplete="off" onSubmit={form.handleSubmit} className={className}>
      <BirthDateField
        birthDate={form.birthDate}
        help={copy.help}
        legendHidden
        serverError={error === "invalid" ? copy.errors.invalid : null}
      />
      {error && error !== "invalid" ? (
        <p role="alert" className="mt-3 text-control leading-5 text-danger-strong">
          {failureMessageFor(copy.errors[error])}
        </p>
      ) : null}
    </form>
  );
}
