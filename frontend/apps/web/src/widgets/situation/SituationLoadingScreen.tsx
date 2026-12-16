"use client";

import {
  CourseGenerateCta,
  CourseLimitSheet,
  LoadingCourseMap,
  SituationLoadingChips,
  SituationLoadingStatus,
  useCourseReadyCue,
  useLoadingPins,
  type CourseLimitSheetProps,
} from "@/features/situation";
import type { SituationAnswers } from "@/entities/course";
import { ChosungQuizCard, type UseChosungQuizResult } from "@/features/loading-quiz";
import { AppShell, BottomActionBar } from "@/shared/ui";
import { cn } from "@dayro/ui";
import styles from "./css/SituationLoadingScreen.module.css";

/** 초성퀴즈 화면 상태. feature 공개 타입을 그대로 쓴다(issue #192). */
export type SituationLoadingQuizViewModel = UseChosungQuizResult;

export interface SituationLoadingScreenProps {
  answers?: SituationAnswers;
  /** 코스 응답이 왔는지. 마지막 핀은 이 뒤에 꽂히고, 꽂혀야 완성(버튼 켜짐)이다. */
  ready?: boolean;
  /** CTA 클릭 시 결과 화면으로 이동. */
  onViewCourse?: () => void;
  /** 초성퀴즈 화면 상태. */
  quiz?: SituationLoadingQuizViewModel;
  /** 생성 중 나가기(issue #341). 이미 보낸 요청은 취소되지 않는다. */
  onExit?: () => void;
  exitLabel?: string;
  /** 오늘 코스 만들기 끝 시트(시안 29-02). 요청 없이 이 화면 위로 올라온다. */
  limitSheet?: CourseLimitSheetProps;
}

/**
 * 상황입력 · 코스 만드는 중 화면 (widgets/situation, 개편 D-50 · D-51 · D-76 · D-77 시안 12 · 28).
 * 지도 카드(핀 3개가 차례로 꽂힘) · 안내 문구 · 고른 조건 칩 · 초성퀴즈 · 나가기, 아래 공용 하단 칸에 "코스 보러 가기".
 * 마지막 핀이 꽂히면 완성: 문구가 바뀌고(규칙 B) 버튼이 회색 → 보라(240ms), 지원 기기는 짧게 진동한다.
 * 자동 이동 없이 버튼을 눌러야 결과로 간다. 버튼 · 나가기는 처음부터 자리를 잡아 완성 때 밀림이 없다.
 */
export function SituationLoadingScreen({
  answers,
  ready = false,
  onViewCourse,
  quiz,
  onExit,
  exitLabel,
  limitSheet,
}: SituationLoadingScreenProps) {
  const pins = useLoadingPins(ready);
  useCourseReadyCue(ready, pins.complete);

  return (
    <AppShell
      className={styles.content}
      footer={
        <BottomActionBar>
          <CourseGenerateCta ready={pins.complete} onViewCourse={onViewCourse} />
        </BottomActionBar>
      }
    >
      <LoadingCourseMap landed={pins.landed} drawn={pins.drawn} />
      <SituationLoadingStatus ready={pins.complete} answers={answers} className={styles.status} />
      <SituationLoadingChips answers={answers} className={styles.chips} />
      {quiz?.visible && quiz.question ? (
        <ChosungQuizCard
          className={styles.quiz}
          question={quiz.question}
          input={quiz.input}
          solved={quiz.solved}
          feedback={quiz.feedback}
          locked={quiz.locked}
          feedbackCopy={quiz.feedbackCopy}
          inputRef={quiz.inputRef}
          onInputChange={quiz.onInputChange}
          onSubmit={quiz.onSubmit}
          onNext={quiz.onNext}
          onSkip={quiz.onSkip}
        />
      ) : null}
      {/* 나가기는 본문 끝(하단 칸 위). 완성 뒤에는 숨기되 자리는 남겨 위 내용이 밀리지 않게(2026-12-13 사용자). */}
      {onExit && exitLabel ? (
        <button type="button" className={cn(styles.exit, pins.complete && "invisible")} onClick={onExit}>
          {exitLabel}
        </button>
      ) : null}
      {limitSheet ? <CourseLimitSheet {...limitSheet} /> : null}
    </AppShell>
  );
}
