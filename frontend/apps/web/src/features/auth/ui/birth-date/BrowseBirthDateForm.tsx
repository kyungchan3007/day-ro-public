"use client";

import { BFF_ENDPOINTS } from "@/shared/api/endpoints";
import { encodeNextPathParam } from "@/shared/lib/next-path-param";
import { authStatic } from "@/shared/static/auth";
import { Button, cn } from "@dayro/ui";
import { motionClass, motionOrder } from "@/shared/ui/motion";

import {
  useBrowseBirthDateForm,
  type BrowseBirthDateError,
} from "../../hooks/birth-date/useBrowseBirthDateForm";
import { BirthDateField } from "./BirthDateField";

export interface BrowseBirthDateFormProps {
  /** 확인 후 돌아갈 내부 경로(서버 page 가 검증한 값). */
  next?: string;
  /** 서버가 돌려보낸 오류(입력값은 URL 에 싣지 않으므로 코드만 온다). */
  initialError?: BrowseBirthDateError;
  className?: string;
}

/**
 * 둘러보기 생년월일 단계 폼 (features/auth 조각, issue #515 D-01 · D-02).
 * 가입 확인과 같은 생년월일 세 칸을 쓰고, 판단 · 이동은 Route Handler 가 맡는다.
 * 만 14세 이상이면 다음 화면, 미만이어도 막지 않고 미만 표시를 남긴 채 다음 화면으로 간다.
 */
export function BrowseBirthDateForm({ next, initialError, className }: BrowseBirthDateFormProps) {
  const { submitLabel, pendingLabel } = authStatic.birthYear;
  const { errors } = authStatic.ageCheck.signup;
  const { birthDate, error, pending, submitDisabled, handleSubmit } = useBrowseBirthDateForm(initialError);

  return (
    <form
      action={`${BFF_ENDPOINTS.authAgeCheck}/`}
      method="post"
      noValidate
      autoComplete="off"
      onSubmit={handleSubmit}
      className={className}
    >
      <input type="hidden" name="intent" value="browse" />
      {next ? <input type="hidden" name="next" value={encodeNextPathParam(next)} /> : null}

      {/* 제목 줄 가림 뒤 생년월일 칸(140ms) → 확인(210ms) 6px 등장(시안 26, issue #528). 숫자는 굴리지 않는다. */}
      <div className={motionClass.softIn} style={motionOrder(2)}>
        <BirthDateField
          birthDate={birthDate}
          serverError={error === "birth_date_invalid" ? errors.birth_date_invalid : null}
        />
      </div>
      {error === "verification_failed" ? (
        <p role="alert" className="mt-2 text-control leading-5 text-danger-strong">
          {errors.verification_failed}
        </p>
      ) : null}

      <Button
        type="submit"
        size="lg"
        fullWidth
        disabled={submitDisabled}
        className={cn("mt-5", motionClass.softIn)}
        style={motionOrder(3)}
      >
        {pending ? pendingLabel : submitLabel}
      </Button>
    </form>
  );
}
