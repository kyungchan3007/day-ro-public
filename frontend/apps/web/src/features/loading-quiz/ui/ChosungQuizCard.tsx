"use client";

import { useId, type FormEvent, type RefObject } from "react";

import { cn } from "@dayro/ui";
import { loadingQuizStatic } from "@/shared/static/loading-quiz";
import { motionClass } from "@/shared/ui/motion";

import type { ChosungQuizFeedbackCopy } from "../model/feedback-copy";
import type { ChosungQuizFeedback, ChosungQuizQuestion } from "../model/types";
import styles from "./css/ChosungQuizCard.module.css";

export interface ChosungQuizCardProps {
  /** 현재 문제(초성 + 힌트). */
  question: ChosungQuizQuestion;
  /** 정답 입력값. */
  input: string;
  /** 정답을 맞힌 상태인지. */
  solved: boolean;
  /** 최근 제출 피드백(문구 색 · 접근성 상태용). */
  feedback: ChosungQuizFeedback;
  /** 입력 · 제출 잠금. 규칙은 `useChosungQuiz`(model `isQuizLocked`)가 정한다. */
  locked: boolean;
  /** 피드백 문구. 상태 → 문구 선택은 model `getQuizFeedbackCopy` 가 정한다. */
  feedbackCopy: ChosungQuizFeedbackCopy;
  /** 정답 입력칸 ref(문제 전환 시 포커스 복귀는 훅이 처리). */
  inputRef?: RefObject<HTMLInputElement | null>;
  onInputChange: (value: string) => void;
  onSubmit: () => void;
  onNext: () => void;
  onSkip: () => void;
  className?: string;
}

/**
 * chosung-quiz-card : 로딩 대기 중 초성퀴즈 미니게임 카드(순수 UI).
 *
 * 상태/판정/순환은 `useChosungQuiz`가 소유하고, 이 컴포넌트는 값과 핸들러를
 * 마크업에 바인딩만 한다. 개편 D-50 시안 12: 연회색 상자 · 윗줄 제목 + 오른쪽 건너뛰기(맞히면 다음 문제) ·
 * 왼쪽 정렬 초성 · 힌트 · 입력칸 옆 흰 제출 버튼.
 */
export function ChosungQuizCard({
  question,
  input,
  solved,
  feedback,
  locked,
  feedbackCopy,
  inputRef,
  onInputChange,
  onSubmit,
  onNext,
  onSkip,
  className,
}: ChosungQuizCardProps) {
  const copy = loadingQuizStatic;
  const titleId = useId();
  const inputId = useId();
  const feedbackId = useId();

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onSubmit();
  };

  return (
    <section aria-labelledby={titleId} className={cn(styles.card, className)}>
      <div className={styles.top}>
        <p id={titleId} className={styles.title}>
          {copy.title}
        </p>
        {/* 맞히면 "건너뛰기" 자리에 "다음 문제"(2026-12-12 사용자) */}
        {solved ? (
          <button type="button" className={styles.link} onClick={onNext}>
            {copy.nextLabel}
          </button>
        ) : (
          <button type="button" className={styles.link} onClick={onSkip}>
            {copy.skipLabel}
          </button>
        )}
      </div>

      <p lang="ko" className={styles.chosung}>
        {question.chosung}
      </p>
      <p className={styles.hint}>
        {copy.hintPrefix}: {question.hint}
      </p>

      <form onSubmit={handleSubmit} className={styles.form}>
        <label htmlFor={inputId} className="sr-only">
          {copy.inputLabel}
        </label>
        {/* 글자 16px 미만이면 아이폰 사파리가 포커스 시 화면을 확대하고 그대로 둔다(issue #214). */}
        <input
          id={inputId}
          ref={inputRef}
          value={input}
          onChange={(event) => onInputChange(event.target.value)}
          disabled={locked}
          placeholder={copy.inputPlaceholder}
          autoComplete="off"
          aria-describedby={feedback === "none" ? undefined : feedbackId}
          aria-invalid={feedback === "wrong"}
          className={styles.input}
        />
        <button type="submit" disabled={locked} className={cn(styles.submit, motionClass.pressable)}>
          {copy.submitLabel}
        </button>
      </form>

      <p
        id={feedbackId}
        role="status"
        aria-live="polite"
        className={cn(
          styles.feedback,
          feedback === "correct" && "text-success",
          feedback === "wrong" && "text-danger",
          feedback === "revealed" && "text-text-strong",
        )}
      >
        {feedbackCopy.message}
        {feedbackCopy.detail ? <span className={styles.detail}>{feedbackCopy.detail}</span> : null}
      </p>
    </section>
  );
}
