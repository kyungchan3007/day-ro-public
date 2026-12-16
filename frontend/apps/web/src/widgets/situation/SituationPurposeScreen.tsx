"use client";

import type { ReactNode } from "react";

import { Container } from "@/shared/ui";
import { PurposeOptionGrid, SituationConditionBox, usePurposeStep } from "@/features/situation";
import type { PurposeChoice, SituationAnswers } from "@/entities/course";
import { situationStatic } from "@/shared/static/situation";
import { SituationStepShell, StepHeading, type GenerateQuota } from "./step";
import styles from "./css/SituationPurposeScreen.module.css";

export interface SituationPurposeScreenProps {
  /** 메뉴 로그인 직전 호출(흐름 스냅샷 인계, issue #181). */
  onBeforeLogin?: () => void;
  /** 진행 표시용. 기본 4. */
  stepNumber?: number;
  /** 전체 스텝 수. 기본 4(시안). */
  totalSteps?: number;
  /** 이전 선택값(뒤로 왔을 때 복원). */
  value?: PurposeChoice;
  /** 1 · 2단계에서 고른 값 — 고른 조건 상자(D-49)에 보인다. */
  answers?: SituationAnswers;
  /** CTA 버튼 문구. 기본 "추천받기!". */
  nextLabel?: string;
  /** 상단 누적 요약 칩 바 슬롯. */
  summary?: ReactNode;
  /** 최초 생성 실패 · 중단 안내(issue #341). */
  notice?: { message: string; retryable: boolean } | null;
  /** 하단 버튼 위 "오늘 코스 만들기 남은 n회"(시안 29). */
  generateQuota?: GenerateQuota;
  onBack?: () => void;
  onNext?: (value: PurposeChoice) => void;
}

/**
 * 상황입력 · 목적 스텝 화면 (widgets/situation, 개편 D-48 · D-49 시안 10).
 * 왼쪽 제목 + 오른쪽 작은 intro 그림 + 목적 4종 카드 + 고른 조건 상자 + '추천받기!' CTA.
 */
export function SituationPurposeScreen({
  stepNumber = 4,
  totalSteps = 4,
  value,
  answers = {},
  nextLabel = "추천받기!",
  summary,
  generateQuota,
  notice,
  onBack,
  onBeforeLogin,
  onNext,
}: SituationPurposeScreenProps) {
  const { selected, setSelected, isValid } = usePurposeStep(value);

  return (
    <SituationStepShell
      stepNumber={stepNumber}
      totalSteps={totalSteps}
      notice={notice?.message}
      nextLabel={notice?.retryable ? situationStatic.loading.retryLabel : nextLabel}
      generateQuota={generateQuota}
      // 둘 다 끝났거나 이어 갈 결과가 없으면 추천받기 비활성(시안 29-03).
      nextDisabled={!isValid || generateQuota?.blocked === true}
      onNext={() => selected && onNext?.(selected)}
      onBack={onBack}
      onBeforeLogin={onBeforeLogin}
    >
      <Container className={styles.content}>
        {summary}
        <StepHeading illustration="intro">
          오늘은
          <br />
          어떤 자리예요?
        </StepHeading>

        <PurposeOptionGrid className={styles.grid} value={selected} onChange={setSelected} />

        <SituationConditionBox answers={answers} purpose={selected} className={styles.conditions} />
      </Container>
    </SituationStepShell>
  );
}
