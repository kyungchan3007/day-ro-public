"use client";

import { useCallback, useState, type FormEvent } from "react";

import { BirthYearError, requestRegisterBirthYear, type BirthYearFailure } from "../../api/birth-year";
import { useBirthDateInput, type UseBirthDateInputResult } from "./useBirthDateInput";

export type BirthYearFormError = Exclude<BirthYearFailure, "under14">;

export interface UseBirthYearFormOptions {
  /** 등록이 끝났을 때(이미 등록됨 · 서버 기능 꺼짐 포함). */
  onDone: () => void;
  /** 서버가 만 14세 미만이라고 할 때(403) — BFF 가 로그아웃 · 미만 표시를 마쳤으니 안내 화면으로 옮긴다(issue #515 D-08). */
  onUnder14: () => void;
}

export interface UseBirthYearFormResult {
  birthDate: UseBirthDateInputResult;
  /** 마지막 제출 실패 이유(만 14세 미만은 화면을 옮기므로 없음). 생년월일을 바꾸면 지운다. */
  error: BirthYearFormError | null;
  pending: boolean;
  /** 생년월일이 올바르지 않거나 보내는 중이면 true. */
  submitDisabled: boolean;
  handleSubmit: (event: FormEvent<HTMLFormElement>) => void;
}

/**
 * 기존 회원 생년월일 등록 폼 상태 훅 (백엔드 #458, 2026-12-05).
 * 등록 성공(이미 등록됨 · 서버 기능 꺼짐 포함)이면 `onDone` — 코스 생성으로 넘어간다.
 * 만 14세 미만(403)이면 `onUnder14` — 만 14세 미만 안내로 옮긴다(보내는 중 상태는 그대로 둬 다시 누르지 못하게, issue #515 D-08).
 * 생년월일은 요청 본문으로만 보내고 저장 · 로그에 남기지 않는다.
 */
export function useBirthYearForm({ onDone, onUnder14 }: UseBirthYearFormOptions): UseBirthYearFormResult {
  const [error, setError] = useState<BirthYearFormError | null>(null);
  const [pending, setPending] = useState(false);
  const birthDate = useBirthDateInput({ onEdit: () => setError(null) });

  const handleSubmit = useCallback(
    (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      if (pending) return;
      if (birthDate.status !== "ok" || !birthDate.value) {
        birthDate.touch();
        return;
      }
      setPending(true);
      setError(null);
      requestRegisterBirthYear(birthDate.value)
        .then(onDone)
        .catch((caught: unknown) => {
          const reason = caught instanceof BirthYearError ? caught.reason : "failed";
          if (reason === "under14") {
            onUnder14();
            return;
          }
          setError(reason);
          setPending(false);
        });
    },
    [birthDate, onDone, onUnder14, pending],
  );

  return {
    birthDate,
    error,
    pending,
    submitDisabled: pending || birthDate.status !== "ok",
    handleSubmit,
  };
}
