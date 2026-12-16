"use client";

import { useId } from "react";

import { BottomActionBar, DoneDialog, ToastViewport } from "@/shared/ui";
import { cn, MailIcon, NavigateIcon, renderToast } from "@dayro/ui";
import { faqStatic } from "@/shared/static/faq";
import { siteFormStatic } from "@/shared/static/site";
import {
  CONTACT_BODY_MAX,
  CONTACT_SUBJECT_MAX,
  formatContactBodyCount,
  type ContactField,
} from "../model/contact-validation";
import { useContactForm } from "../hooks/useContactForm";
import styles from "./css/ContactForm.module.css";

/**
 * 문의하기 폼 (features/faq 조각).
 *
 * 제목·내용·이메일을 입력받아 클라이언트 검증(필수/이메일 형식/3,000자 제한)을 수행하고,
 * 버튼은 늘 눌리며 입력에 문제가 있으면 처음 걸린 칸을 토스트로 안내하고 그 칸으로 포커스를 옮긴다(2026-11-18).
 * 문제가 없으면 문의 BFF(`POST /api/inquiries`, issue #224)로 보낸 뒤 성공 시 완료 모달, 실패 시 버튼 위 안내를 띄운다.
 * 검증 규칙은 model/contact-validation, 전송 상태는 hooks/useContactForm 이 담당한다(issue #229 주석 정리).
 */
export function ContactForm() {
  const { notice, subject, body, email, submitLabel, submittingLabel, done } = faqStatic.contact;
  const {
    draft,
    bodyAtLimit,
    doneOpen,
    submitting,
    errorMessage,
    toast,
    setField,
    submit,
    closeDone,
  } =
    useContactForm();

  const subjectId = useId();
  const bodyId = useId();
  const emailId = useId();
  const fieldIds: Record<ContactField, string> = { subject: subjectId, body: bodyId, email: emailId };

  const handleSubmit = async () => {
    const problem = await submit();
    if (problem) document.getElementById(fieldIds[problem])?.focus();
  };

  return (
    <div className={styles.root}>
      <div className={styles.scrollBody}>
        <div className={styles.notice} role="note">
          <MailIcon size={18} strokeWidth={1.9} className={styles.noticeIcon} />
          <div>
            <p className={styles.noticeTitle}>{notice.title}</p>
            <p className={styles.noticeBody}>{notice.body}</p>
          </div>
        </div>

        <div className={styles.field}>
          <label htmlFor={subjectId} className={styles.label}>
            {subject.label}
            <span className={styles.req} aria-hidden>
              {siteFormStatic.required}
            </span>
          </label>
          <input
            id={subjectId}
            type="text"
            className={styles.input}
            value={draft.subject}
            onChange={(e) => setField("subject", e.target.value)}
            placeholder={subject.placeholder}
            maxLength={CONTACT_SUBJECT_MAX}
            required
          />
        </div>

        <div className={styles.field}>
          <div className={styles.labelRow}>
            <label htmlFor={bodyId} className={styles.label}>
              {body.label}
              <span className={styles.req} aria-hidden>
                {siteFormStatic.required}
              </span>
            </label>
            {/* 시안 22: 글자 수는 라벨 오른쪽 "38 / 3,000" · 굴림 없음(2026-12-13 결정) */}
            <small className={cn(styles.count, bodyAtLimit && styles.countLimit)} aria-live="polite">
              {formatContactBodyCount(draft.body.length)}
            </small>
          </div>
          <textarea
            id={bodyId}
            className={styles.textarea}
            value={draft.body}
            onChange={(e) => setField("body", e.target.value)}
            placeholder={body.placeholder}
            maxLength={CONTACT_BODY_MAX}
            required
          />
          {bodyAtLimit && (
            <p className={styles.limitWarning} role="alert">
              {body.limitWarning}
            </p>
          )}
        </div>

        <div className={styles.field}>
          <label htmlFor={emailId} className={styles.label}>
            {email.label}
            <span className={styles.req} aria-hidden>
              {siteFormStatic.required}
            </span>
          </label>
          <input
            id={emailId}
            type="email"
            className={styles.input}
            value={draft.email}
            onChange={(e) => setField("email", e.target.value)}
            placeholder={email.placeholder}
            required
          />
          <p className={styles.hint}>{email.hint}</p>
        </div>
      </div>

      <BottomActionBar className={styles.bar}>
        {/* 전송 실패 안내: 버튼 바로 위, 입력은 그대로 둔다(issue #224). */}
        {errorMessage ? (
          <p className={styles.submitError} role="alert">
            {errorMessage}
          </p>
        ) : null}
        <button
          type="button"
          className={cn(styles.submit, "focus-ring")}
          disabled={submitting}
          aria-busy={submitting}
          onClick={handleSubmit}
        >
          <NavigateIcon size={17} strokeWidth={1.9} />
          {submitting ? submittingLabel : submitLabel}
        </button>
      </BottomActionBar>

      {/* 입력 안내 토스트 — 헤더 아래 상단 공용 위치(issue #194). */}
      <ToastViewport>{renderToast(toast)}</ToastViewport>

      <DoneDialog
        open={doneOpen}
        onClose={closeDone}
        title={done.title}
        body={done.body}
        confirmLabel={done.confirm}
        tone="strong"
      />
    </div>
  );
}
