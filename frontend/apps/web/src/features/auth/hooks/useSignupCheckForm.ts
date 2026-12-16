"use client";

import { useCallback, useRef, useState, type ChangeEvent, type FormEvent, type RefObject } from "react";
import { useIsClient } from "@dayro/ui/hooks";

import { validateSignupCheck, type SignupAgreements, type SignupCheckError } from "../model/age-check";
import { useBirthDateInput, type UseBirthDateInputResult } from "./birth-date/useBirthDateInput";

/** 폼 필드 이름(Route Handler 와 같은 값). 생년월일 세 칸 이름은 `BIRTH_DATE_FIELD`. */
export const SIGNUP_FIELD = {
  agreeTerms: "agreeTerms",
  agreePrivacy: "agreePrivacy",
} as const;

export interface UseSignupCheckFormResult {
  formRef: RefObject<HTMLFormElement | null>;
  /** "전체 동의" 체크박스가 붙을 때 현재 두 항목 상태로 맞춘다. */
  agreeAllRef: (element: HTMLInputElement | null) => void;
  error: SignupCheckError | undefined;
  pending: boolean;
  /** 하이드레이션 이후에만 true. "전체 동의"는 JS 가 있어야 동작하므로 그 전에는 숨긴다. */
  hydrated: boolean;
  /**
   * 필수 항목(이용약관 · 처리방침)에 모두 동의했는지. 하이드레이션 뒤 제출 버튼 활성화에 쓴다.
   * JS 가 없을 때는 버튼을 막지 않고 서버가 `agreement_required` 로 돌려보낸다.
   */
  agreementsComplete: boolean;
  /**
   * 생년월일 연 · 월 · 일 세 칸 상태(실시간 검사 · 숫자만, 2026-12-05). 화면은 `BirthDateField` 에 그대로 넘긴다.
   * 서버가 돌려보낸 오류(birth_date_invalid)는 `error` 로 따로 보여 준다.
   */
  birthDate: UseBirthDateInputResult;
  /** 동의 상태 · 생년월일 상태와 하이드레이션 · 제출 진행 상태를 반영한 버튼 비활성 여부. */
  submitDisabled: boolean;
  changeAgreement: () => void;
  changeAll: (event: ChangeEvent<HTMLInputElement>) => void;
  handleSubmit: (event: FormEvent<HTMLFormElement>) => void;
}

function checkbox(form: HTMLFormElement | null, name: string): HTMLInputElement | null {
  const element = form?.elements.namedItem(name);
  return element instanceof HTMLInputElement ? element : null;
}

function readAgreements(form: HTMLFormElement | null): SignupAgreements {
  return {
    terms: checkbox(form, SIGNUP_FIELD.agreeTerms)?.checked ?? false,
    privacy: checkbox(form, SIGNUP_FIELD.agreePrivacy)?.checked ?? false,
  };
}

/**
 * 가입 확인 폼 상태 · 전이 훅 (issue #391).
 *
 * 입력값 · 체크 상태는 React state 가 아니라 브라우저 폼이 가진다(uncontrolled).
 * 하이드레이션 전에 입력한 값이 초기값으로 덮이지 않고, JS 가 없어도 같은 폼이 그대로 제출된다.
 * 훅은 입력 형식 맞추기 · 생년월일 실시간 검사 · 전체 동의 동기화 · 제출 전 검사 · 중복 제출 막기만 맡는다.
 * @param initialError 서버가 돌려보낸 제출 오류 코드.
 */
export function useSignupCheckForm(initialError?: SignupCheckError): UseSignupCheckFormResult {
  const formRef = useRef<HTMLFormElement>(null);
  const agreeAllElement = useRef<HTMLInputElement | null>(null);
  const [error, setError] = useState<SignupCheckError | undefined>(initialError);
  const [pending, setPending] = useState(false);
  const [agreementsComplete, setAgreementsComplete] = useState(false);
  const hydrated = useIsClient();
  const clearError = useCallback((target: SignupCheckError) => {
    setError((prev) => (prev === target ? undefined : prev));
  }, []);
  const birthDate = useBirthDateInput({ onEdit: () => clearError("birth_date_invalid") });

  // 두 필수 항목의 실제 체크 상태로 "전체 동의" 표시와 버튼 활성 상태를 맞춘다.
  // "전체 동의"가 붙는 시점(하이드레이션 직후)에도 불려 하이드레이션 전에 체크한 상태를 반영한다.
  const syncAgreeAll = useCallback(() => {
    const { terms, privacy } = readAgreements(formRef.current);
    if (agreeAllElement.current) agreeAllElement.current.checked = terms && privacy;
    setAgreementsComplete(terms && privacy);
  }, []);

  // 하이드레이션 전에 입력한 생년월일은 세 칸 input 이 붙을 때 `useBirthDateInput` 이 읽어 반영한다.
  const agreeAllRef = useCallback(
    (element: HTMLInputElement | null) => {
      agreeAllElement.current = element;
      syncAgreeAll();
    },
    [syncAgreeAll],
  );

  const changeAgreement = useCallback(() => {
    syncAgreeAll();
    clearError("agreement_required");
  }, [clearError, syncAgreeAll]);

  const changeAll = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      for (const name of [SIGNUP_FIELD.agreeTerms, SIGNUP_FIELD.agreePrivacy]) {
        const element = checkbox(formRef.current, name);
        if (element) element.checked = event.target.checked;
      }
      setAgreementsComplete(event.target.checked);
      clearError("agreement_required");
    },
    [clearError],
  );

  const handleSubmit = useCallback(
    (event: FormEvent<HTMLFormElement>) => {
      if (pending) {
        event.preventDefault();
        return;
      }
      const invalid = validateSignupCheck(birthDate.value ?? "", readAgreements(event.currentTarget));
      if (invalid) {
        event.preventDefault();
        birthDate.touch();
        setError(invalid);
        return;
      }
      setPending(true);
    },
    [birthDate, pending],
  );

  return {
    formRef,
    agreeAllRef,
    error,
    pending,
    hydrated,
    agreementsComplete,
    birthDate,
    // 생년월일이 올바르고 필수 동의를 마쳐야 누를 수 있다. 하이드레이션 전(JS 없음)에는 서버 검사에 맡긴다.
    submitDisabled: pending || (hydrated && !(agreementsComplete && birthDate.status === "ok")),
    changeAgreement,
    changeAll,
    handleSubmit,
  };
}
