"use client";

import type { ReactNode } from "react";

import { Container } from "@/shared/ui";
import { situationStatic } from "@/shared/static/situation";
import {
  PlaceCountStepper,
  TimeDurationBox,
  TimeRangeField,
  TimeWheel,
  usePlaceCountStep,
  useTimeRangeStep,
} from "@/features/situation";
import type { TimeRange } from "@/entities/course";
import { SituationStepShell, StepHeading, type GenerateQuota } from "./step";
import styles from "./css/SituationTimeScreen.module.css";

/** 시안 초기 상태(오전 6:55 ~ 오후 12:55). */
const DEFAULT_RANGE: TimeRange = {
  start: { meridiem: "오전", hour: 6, minute: 55 },
  end: { meridiem: "오후", hour: 12, minute: 55 },
};
const durationMetaCopy = situationStatic.time.durationMeta;

export interface SituationTimeScreenProps {
  /** 메뉴 로그인 직전 호출(흐름 스냅샷 인계, issue #181). */
  onBeforeLogin?: () => void;
  /** 진행 표시용. 기본 1. */
  stepNumber?: number;
  /** 전체 스텝 수. 기본 4(시안). */
  totalSteps?: number;
  /** 이전에 입력한 값(뒤로 왔을 때 복원). */
  value?: TimeRange;
  /** 이전에 고른 장소 수(뒤로 왔을 때 복원, issue #247). 없으면 기본 3곳. */
  placeCount?: number;
  /** 다음(CTA) 버튼 문구. 다음 스텝을 예고한다. 기본 "다음". */
  nextLabel?: string;
  /** 상단 누적 요약 칩 바 슬롯. */
  summary?: ReactNode;
  /** 처음부터 다시 해야 하는 안내(코스 요청 만료, 오류 정리 3단계 잔여). */
  notice?: { message: string } | null;
  /** 하단 버튼 위 "오늘 코스 만들기 남은 n회"(시안 29). */
  generateQuota?: GenerateQuota;
  onBack?: () => void;
  onNext?: (range: TimeRange, placeCount: number) => void;
}

/**
 * 상황입력 · 시간 스텝 화면 (widgets/situation, 개편 D-44 · D-45 시안 08).
 * 단계 틀(진행 표시 · 다음 버튼) + 시작 · 종료 칸 + 함께하는 시간 한 줄 상자 + 휠 피커 + 장소 수 카드(issue #247).
 */
export function SituationTimeScreen({
  stepNumber = 1,
  totalSteps = 4,
  value,
  placeCount: initialPlaceCount,
  nextLabel = "다음",
  summary,
  generateQuota,
  notice,
  onBack,
  onBeforeLogin,
  onNext,
}: SituationTimeScreenProps) {
  const {
    range,
    activeField,
    setActiveField,
    setActiveTime,
    isValid,
    overnight,
    durationParts,
    exceedsLimit,
    belowMinLimit,
    minDurationLabel,
    maxDurationLabel,
  } = useTimeRangeStep(value ?? DEFAULT_RANGE);
  const places = usePlaceCountStep(initialPlaceCount);

  return (
    <SituationStepShell
      stepNumber={stepNumber}
      totalSteps={totalSteps}
      notice={notice?.message}
      nextLabel={nextLabel}
      generateQuota={generateQuota}
      nextDisabled={!isValid}
      onNext={() => onNext?.(range, places.count)}
      onBack={onBack}
      onBeforeLogin={onBeforeLogin}
      className={styles.screen}
    >

      <Container className={styles.content}>
        {summary}
        <StepHeading>
          이번 데이트 시간은
          <br />
          어떻게 되나요?
        </StepHeading>

        <TimeRangeField
          className={styles.field}
          range={range}
          activeField={activeField}
          onSelectField={setActiveField}
          overnight={overnight}
        />

        {/* 범위 문구는 shared/static 에서 바인딩한다(issue #229). 범위 밖 안내는 상자 아래 한 줄(2026-12-12 사용자) */}
        <TimeDurationBox
          className={styles.duration}
          hours={durationParts.hours}
          minutes={durationParts.minutes}
          overnight={overnight}
          rangeLabel={durationMetaCopy.range(minDurationLabel, maxDurationLabel)}
          warning={
            belowMinLimit
              ? durationMetaCopy.belowMin(minDurationLabel)
              : exceedsLimit
                ? durationMetaCopy.exceedsMax(maxDurationLabel)
                : null
          }
        />

        <TimeWheel
          className={styles.wheel}
          value={range[activeField]}
          onChange={setActiveTime}
        />

        <PlaceCountStepper
          className={styles.placeCount}
          count={places.count}
          canDecrease={places.canDecrease}
          canIncrease={places.canIncrease}
          onDecrease={places.decrease}
          onIncrease={places.increase}
        />
      </Container>
    </SituationStepShell>
  );
}
