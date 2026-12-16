"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useToast } from "@dayro/ui";

import { faqStatic } from "@/shared/static/faq";

import {
  clampContactSubject,
  clampContactBody,
  firstContactProblem,
  type ContactDraft,
  type ContactField,
} from "../model/contact-validation";
import { getInquiryErrorMessage, toInquiryRequest } from "../model/inquiry-submit";
import { InquiryRequestError, requestInquiry } from "../api/submit-inquiry";
import { ROUTES } from "@/shared/config/routes";
import { useActionHold } from "@/shared/lib/useActionHold";

/**
 * 문의하기 폼 상태/전이 훅.
 *
 * ContactForm UI 에서 입력 상태, 글자수 제한, 완료 모달 open/close,
 * 완료 후 FAQ 복귀 정책을 분리해 렌더링 책임과 orchestration 책임을 나눈다.
 * 제출은 문의 API 로 보낸 뒤 성공하면 완료 모달, 실패하면 입력은 그대로 두고 안내 문구(issue #224).
 */
export function useContactForm() {
  const router = useRouter();

  const [draft, setDraft] = useState<ContactDraft>({
    subject: "",
    body: "",
    email: "",
  });
  const [bodyAtLimit, setBodyAtLimit] = useState(false);
  const [doneOpen, setDoneOpen] = useState(false);
  // 보내는 중 연타 막기(hold, 2026-12-16)
  const { held: submitting, run } = useActionHold();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const { display: toast, show } = useToast();

  /**
   * 특정 필드 값을 갱신한다.
   * body 는 최대 길이를 강제하고 경고 노출 여부를 함께 계산한다.
   */
  const setField = (field: keyof ContactDraft, value: string) => {
    // 고치기 시작하면 이전 실패 안내를 지운다.
    setErrorMessage(null);
    if (field === "subject") {
      const nextSubject = clampContactSubject(value);
      setDraft((prev) => ({ ...prev, subject: nextSubject.value }));
      return;
    }

    if (field === "body") {
      const nextBody = clampContactBody(value);
      setDraft((prev) => ({ ...prev, body: nextBody.value }));
      setBodyAtLimit(nextBody.atLimit);
      return;
    }

    setDraft((prev) => ({ ...prev, [field]: value }));
  };

  /**
   * 문의 폼 제출. 보내는 중에는 다시 누를 수 없고, 성공해야 완료 모달을 연다.
   * 입력에 문제가 있으면 보내지 않고 처음 걸린 칸을 토스트로 안내한다(버튼은 늘 눌린다 — 왜 안 되는지 알려 주기 위해).
   * @returns 문제가 있던 칸(화면이 그 칸으로 포커스를 옮긴다). 없으면 null.
   */
  const submit = async (): Promise<ContactField | null> => {
    if (submitting) return null;
    const problem = firstContactProblem(draft);
    if (problem) {
      show(faqStatic.contact.validation[problem], "info");
      return problem;
    }

    const result = await run(async () => {
      setErrorMessage(null);
      await requestInquiry(toInquiryRequest(draft));
    });
    if (result.status === "done") {
      setDoneOpen(true);
    } else if (result.status === "failed") {
      const { error } = result;
      setErrorMessage(getInquiryErrorMessage(error instanceof InquiryRequestError ? error.status : null));
    }
    return null;
  };

  /** 완료 모달을 닫고 FAQ 목록으로 돌아간다. */
  const closeDone = () => {
    setDoneOpen(false);
    router.push(ROUTES.faq);
  };

  return {
    draft,
    bodyAtLimit,
    doneOpen,
    submitting,
    errorMessage,
    toast,
    setField,
    submit,
    closeDone,
  };
}
