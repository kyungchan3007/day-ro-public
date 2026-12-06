"use client";

import type {
  PopularRegionKeyword,
  RegionGroup,
  SituationFlowStep,
} from "@/features/situation";
import {
  SituationStepGuide,
  SituationSummary,
} from "@/features/situation";
import { ToastViewport } from "@/shared/ui/toast";
import { renderToast, type ToastDisplay } from "@dayro/ui";
import type { ComponentType, ReactNode } from "react";
import type { SituationAnswers } from "@/entities/course";
import type { PlaceCandidate } from "@/shared/api/openapi/dayro.openapi";
import dynamic from "next/dynamic";
import { SituationTimeScreen } from "./SituationTimeScreen";
import { useSituationFlowController } from "./hooks";
import styles from "./css/SituationFlow.module.css";

// 초기 스텝(시간)만 static 로 즉시 렌더하고, 비초기 화면은 스텝 진행 시에만 필요하므로
// next/dynamic 으로 지연 로드해 /course/new 초기 클라이언트 번들에서 분리한다.
// (특히 지도 화면은 @dnd-kit·카카오맵 의존성을 끌고 온다.) ssr 기본값 유지 → 직접 진입 시 SSR 보존.
const SituationRegionScreen = dynamic(() =>
  import("./SituationRegionScreen").then((m) => m.SituationRegionScreen),
);
const SituationPurposeScreen = dynamic(() =>
  import("./SituationPurposeScreen").then((m) => m.SituationPurposeScreen),
);
// 기존 회원 생년월일 화면 — 서버가 출생연도를 요구할 때만 뜨므로 지연 로드한다.
const SituationBirthYearScreen = dynamic(() =>
  import("./SituationBirthYearScreen").then((m) => m.SituationBirthYearScreen),
);
const SituationLoadingScreen = dynamic(() =>
  import("./SituationLoadingScreen").then((m) => m.SituationLoadingScreen),
);
// 결과 · 지도 화면은 다른 위젯이라 여기서 import 하지 않는다 — 조합 파일(app/course/new)이 지연 로드해 슬롯으로 넘긴다.

/** 결과(장소 선택) 화면 슬롯이 받는 값. */
export interface SituationResultScreenProps {
  candidates: PlaceCandidate[];
  remainingRetries?: number;
  retryExhausted?: boolean;
  toast?: ToastDisplay;
  onBack?: () => void;
  onBeforeLogin?: () => void;
  onReroll?: () => void;
  onComplete?: (places: PlaceCandidate[]) => void;
}

/** 확정 코스(지도) 화면 슬롯이 받는 값. */
export interface SituationCourseScreenProps {
  places: PlaceCandidate[];
  answers: SituationAnswers;
  onBack?: () => void;
  onBeforeLogin?: () => void;
}

/**
 * 상황입력 위저드 셸 (widgets/situation).
 */
export interface SituationFlowProps {
  step: SituationFlowStep;
  /** 화면 상태 스냅샷 키(issue #129). 조건·후보는 클라이언트 흐름 상태에서 복원한다. */
  rev?: string;
  regionGroups: RegionGroup[];
  popularRegionKeywords: PopularRegionKeyword[];
  /** 결과 화면(widgets/course-result) — 조합 파일이 지연 로드해 넘긴다. */
  ResultScreen: ComponentType<SituationResultScreenProps>;
  /** 확정 코스 화면(widgets/course-map) — 조합 파일이 지연 로드해 넘긴다. */
  CourseScreen: ComponentType<SituationCourseScreenProps>;
}

export function SituationFlow({
  step,
  rev,
  regionGroups,
  popularRegionKeywords,
  ResultScreen,
  CourseScreen,
}: SituationFlowProps) {
  const flow = useSituationFlowController({ step, rev, regionGroups, popularRegionKeywords });

  // 흐름 상태 복원 전(서버 렌더·hydration)에는 화면 높이만 확보한 빈 셸을 둔다.
  // 결과·지도 화면은 복원된 데이터로 처음 마운트되어야 초기 state 가 비지 않는다.
  // 확인 단계(로그인 · 생년월일 판단 중)도 같은 빈 셸 — 곧바로 로그인 · 로딩 · 생년월일 화면으로 바뀐다.
  if (flow.kind === "restoring" || flow.kind === "gate") {
    return <div className="min-h-dvh" aria-busy="true" />;
  }

  if (flow.kind === "birthYear") {
    return (
      <>
        <SituationBirthYearScreen
          onRegistered={flow.onRegistered}
          onUnder14={flow.onUnder14}
          onSkip={flow.onSkip} onBack={flow.onBack} />
        <ToastViewport>{renderToast(flow.toast)}</ToastViewport>
      </>
    );
  }

  if (flow.kind === "loading") {
    return (
      <SituationLoadingScreen
        answers={flow.answers}
        ready={flow.ready}
        onViewCourse={flow.onViewCourse}
        quiz={flow.quiz}
        onExit={flow.onExit}
        exitLabel={flow.exitLabel}
      />
    );
  }

  if (flow.kind === "result") {
    return (
      <ResultScreen
        candidates={flow.candidates}
        remainingRetries={flow.remainingRetries}
        retryExhausted={flow.retryExhausted}
        toast={flow.toast}
        onBack={flow.handleBack}
        onBeforeLogin={flow.handleBeforeLogin}
        onReroll={flow.handleReroll}
        onComplete={flow.handleComplete}
      />
    );
  }

  if (flow.kind === "course") {
    return (
      <CourseScreen
        places={flow.selectedPlaces}
        answers={flow.answers}
        onBack={flow.handleBack}
        onBeforeLogin={flow.handleBeforeLogin}
      />
    );
  }

  // 토스트는 헤더 아래 상단 공용 위치(ToastViewport)에 띄운다(issue #194).
  const stepToast = renderToast(flow.toast);

  // 요약 칩 바 · 토스트 영역은 스텝 공통으로 한 번만 만들고, 화면만 스텝별로 고른다(issue #229).
  const summary = (
    <SituationSummary
      answers={flow.answers}
      currentStep={flow.currentStep}
      onEdit={flow.editStep}
      className={styles.summary}
    />
  );

  let screen: ReactNode;
  switch (flow.currentStep) {
    case "purpose":
      screen = (
        <SituationPurposeScreen
          stepNumber={flow.stepNumber}
          totalSteps={flow.totalSteps}
          value={flow.answers.purpose}
          nextLabel={flow.nextLabel}
          notice={flow.generationNotice}
          summary={summary}
          onBack={flow.handleBack}
          onBeforeLogin={flow.handleBeforeLogin}
          onNext={flow.setPurpose}
        />
      );
      break;
    case "region":
      screen = (
        <SituationRegionScreen
          groups={regionGroups}
          popularKeywords={popularRegionKeywords}
          stepNumber={flow.stepNumber}
          totalSteps={flow.totalSteps}
          value={flow.answers.region}
          nextLabel={flow.nextLabel}
          summary={summary}
          onBack={flow.handleBack}
          onBeforeLogin={flow.handleBeforeLogin}
          onNext={flow.setRegion}
        />
      );
      break;
    case "time":
    default:
      screen = (
        <SituationTimeScreen
          stepNumber={flow.stepNumber}
          totalSteps={flow.totalSteps}
          value={flow.answers.time}
          placeCount={flow.answers.placeCount}
          nextLabel={flow.nextLabel}
          notice={flow.generationNotice}
          summary={summary}
          onBack={flow.handleBack}
          onBeforeLogin={flow.handleBeforeLogin}
          onNext={flow.setTime}
        />
      );
  }

  return (
    <>
      {screen}
      <ToastViewport>
        {/* Fragment 로 감싸면 비어 있어도 자식 1개로 세어져 빈 토스트 영역이 남는다 → 직접 자식으로 둔다. */}
        {/* 첫 진입 안내는 시간 스텝(그 밖 기본값 포함)에서만 함께 둔다(가시성 판단은 컨트롤러). */}
        {flow.currentStep !== "purpose" && flow.currentStep !== "region" && flow.stepGuideVisible ? (
          <SituationStepGuide />
        ) : null}
        {stepToast}
      </ToastViewport>
    </>
  );
}
