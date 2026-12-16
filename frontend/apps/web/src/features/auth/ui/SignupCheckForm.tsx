"use client";

import { useId, type ChangeEvent, type ReactNode, type Ref } from "react";

import { BFF_ENDPOINTS } from "@/shared/api/endpoints";
import { encodeNextPathParam } from "@/shared/lib/next-path-param";
import { authStatic } from "@/shared/static/auth";
import { sitePolicyLinks } from "@/shared/static/site";
import { Button, Choice, cn } from "@dayro/ui";
import { motionClass, motionOrder } from "@/shared/ui/motion";

import { SIGNUP_FIELD, useSignupCheckForm } from "../hooks/useSignupCheckForm";
import type { AgeCheckNotice, SignupCheckError } from "../model/age-check";
import { BirthDateField } from "./birth-date/BirthDateField";

export interface SignupCheckFormProps {
  /** 확인 후 돌아갈 내부 경로(서버 page 가 검증한 값). */
  next?: string;
  /** 가입 거절 · 만료로 돌아온 상태. 다시 제출할 때까지 유지한다. */
  notice?: AgeCheckNotice;
  /** 서버가 돌려보낸 제출 오류(입력값은 URL 에 싣지 않으므로 코드만 온다). */
  initialError?: SignupCheckError;
  /** form 요소 className(배치는 화면 조합 쪽에서 준다). */
  className?: string;
}

/**
 * 가입 확인 폼 (features/auth 조각, issue #391): 생년월일(연 · 월 · 일 세 칸, 2026-12-05) + 이용약관 · 개인정보 처리방침 동의.
 * JS 없이도 폼 POST 로 동작하고, JS 가 있으면 입력 형식 · 전체 동의 · 제출 전 검사를 돕는다(상태는 훅).
 * 입력은 uncontrolled 라서 하이드레이션 전에 입력한 값도 그대로 남는다.
 * 생년월일은 Route Handler 가 백엔드로만 보내고(백엔드는 출생연도만 보관) 프론트 어디에도 남기지 않으며, 브라우저 자동완성에도 남기지 않는다.
 */
export function SignupCheckForm({ next, notice, initialError, className }: SignupCheckFormProps) {
  const copy = authStatic.ageCheck.signup;
  const agreementErrorId = useId();
  const {
    formRef,
    agreeAllRef,
    error,
    hydrated,
    birthDate,
    submitDisabled,
    changeAgreement,
    changeAll,
    handleSubmit,
  } = useSignupCheckForm(initialError);

  const agreementError = error === "agreement_required";

  const items = [
    { name: SIGNUP_FIELD.agreeTerms, label: copy.termsLabel, href: sitePolicyLinks.terms.href },
    { name: SIGNUP_FIELD.agreePrivacy, label: copy.privacyLabel, href: sitePolicyLinks.privacy.href },
  ];

  return (
    <form
      ref={formRef}
      action={`${BFF_ENDPOINTS.authAgeCheck}/`}
      method="post"
      noValidate
      autoComplete="off"
      onSubmit={handleSubmit}
      className={className}
    >
      <input type="hidden" name="intent" value="login" />
      {next ? <input type="hidden" name="next" value={encodeNextPathParam(next)} /> : null}
      {notice ? <input type="hidden" name="notice" value={notice} /> : null}

      {/* 입력하면서 바로 알리는 안내가 우선, 없으면 서버가 돌려보낸 오류(입력을 바꾸면 지워진다). */}
      {/* 등장(시안 26, issue #528): 제목 줄 가림 뒤 칸 140 → 안내 210 → 약관 줄 280 · 350 · 420 → 버튼 490ms. */}
      <div className={motionClass.softIn} style={motionOrder(2)}>
        <BirthDateField
          birthDate={birthDate}
          help={copy.birthDateHelp}
          helpMotionOrder={3}
          serverError={error === "birth_date_invalid" ? copy.errors.birth_date_invalid : null}
        />
      </div>

      <fieldset
        className="mt-5 border-t border-border pt-3"
        aria-describedby={agreementError ? agreementErrorId : undefined}
      >
        <legend className="sr-only">{copy.agreementsLegend}</legend>
        {/* 전체 동의는 JS 로만 두 항목을 바꿀 수 있어 하이드레이션 전에는 보이지 않는다. */}
        {hydrated ? (
          <div className={cn("flex", motionClass.softIn)} style={motionOrder(4)}>
            <AgreementCheckbox inputRef={agreeAllRef} onChange={changeAll} bold>
              {copy.agreeAllLabel}
            </AgreementCheckbox>
          </div>
        ) : null}
        {items.map((item, index) => (
          <div key={item.name} className={cn("flex items-center gap-2", motionClass.softIn)} style={motionOrder(5 + index)}>
            <AgreementCheckbox name={item.name} onChange={changeAgreement}>
              <span className="text-text-muted">{copy.requiredPrefix}</span> {item.label}
            </AgreementCheckbox>
            {/* 새 탭으로 열어 입력한 값이 사라지지 않게 한다. */}
            <a
              href={item.href}
              target="_blank"
              rel="noopener noreferrer"
              className="ml-auto flex min-h-11 shrink-0 items-center px-1 text-control text-text-muted underline focus-ring"
            >
              {copy.viewLabel}
              <span className="sr-only"> {item.label}</span>
            </a>
          </div>
        ))}
      </fieldset>

      {error && error !== "birth_date_invalid" ? (
        <p
          id={agreementError ? agreementErrorId : undefined}
          role="alert"
          className="mt-2 text-control leading-5 text-danger-strong"
        >
          {copy.errors[error]}
        </p>
      ) : null}

      {/* 생년월일이 올바르고 필수 항목에 모두 동의해야 누를 수 있다. 하이드레이션 전(JS 없음)에는 막지 않고 서버 검사에 맡긴다. */}
      <Button
        type="submit"
        size="lg"
        fullWidth
        disabled={submitDisabled}
        className={cn("mt-5", motionClass.softIn)}
        style={motionOrder(7)}
      >
        {copy.submitLabel}
      </Button>
    </form>
  );
}

interface AgreementCheckboxProps {
  name?: string;
  inputRef?: Ref<HTMLInputElement>;
  onChange: (event: ChangeEvent<HTMLInputElement>) => void;
  bold?: boolean;
  children: ReactNode;
}

/**
 * 동의 체크박스 한 줄. 실제 input 은 숨기고 같은 모양의 표시를 그린다.
 * 표시는 네이티브 체크 상태(peer-checked)를 따르므로 JS 가 없어도 눌린 상태가 보인다.
 * 체크하는 순간 표시가 도장처럼 찍힌다(240ms 튕김, 모션 규칙 H "약관 체크: 체크 표시 도장", issue #528).
 */
function AgreementCheckbox({ name, inputRef, onChange, bold, children }: AgreementCheckboxProps) {
  return (
    <Choice
      name={name}
      ref={inputRef}
      value={name ? "on" : undefined}
      onChange={onChange}
      className={cn("min-h-11 flex-1 gap-2.5", motionClass.choiceStamp)}
    >
      <span className={cn("text-control text-text-strong", bold ? "font-bold" : "font-medium")}>{children}</span>
    </Choice>
  );
}
