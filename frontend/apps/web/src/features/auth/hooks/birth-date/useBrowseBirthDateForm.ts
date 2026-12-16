"use client";

import { useCallback, useState, type FormEvent } from "react";
import { useIsClient } from "@dayro/ui/hooks";

import type { SignupCheckError } from "../../model/age-check";
import { useBirthDateInput, type UseBirthDateInputResult } from "./useBirthDateInput";

/** 둘러보기 생년월일 단계에서 서버가 돌려보낼 수 있는 오류(약관 동의는 없다). */
export type BrowseBirthDateError = Exclude<SignupCheckError, "agreement_required">;

export interface UseBrowseBirthDateFormResult {
  birthDate: UseBirthDateInputResult;
  /** 서버가 돌려보낸 오류. 생년월일을 바꾸면 지운다. */
  error: BrowseBirthDateError | undefined;
  pending: boolean;
  /** 생년월일이 올바르지 않거나 보내는 중이면 true. 하이드레이션 전(JS 없음)에는 막지 않고 서버 검사에 맡긴다. */
  submitDisabled: boolean;
  handleSubmit: (event: FormEvent<HTMLFormElement>) => void;
}

/**
 * 둘러보기 생년월일 단계 폼 상태 훅 (issue #515 D-01 · D-02).
 * 폼은 브라우저가 그대로 POST 한다(JS 없이도 동작). 훅은 실시간 검사 · 제출 전 막기 · 중복 제출 막기만 맡는다.
 * 생년월일은 Route Handler 가 백엔드 확인에만 쓰고 어디에도 남기지 않는다.
 * @param initialError 서버가 돌려보낸 오류 코드.
 */
export function useBrowseBirthDateForm(initialError?: BrowseBirthDateError): UseBrowseBirthDateFormResult {
  const [error, setError] = useState<BrowseBirthDateError | undefined>(initialError);
  const [pending, setPending] = useState(false);
  const hydrated = useIsClient();
  const birthDate = useBirthDateInput({ onEdit: () => setError(undefined) });

  const handleSubmit = useCallback(
    (event: FormEvent<HTMLFormElement>) => {
      if (pending) {
        event.preventDefault();
        return;
      }
      if (birthDate.status !== "ok") {
        event.preventDefault();
        birthDate.touch();
        return;
      }
      setPending(true);
    },
    [birthDate, pending],
  );

  return {
    birthDate,
    error,
    pending,
    submitDisabled: pending || (hydrated && birthDate.status !== "ok"),
    handleSubmit,
  };
}
