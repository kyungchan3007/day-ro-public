"use client";

import type { ReactNode } from "react";

import { BottomActionBar, AppShell } from "@/shared/ui";
import { Button, cn } from "@dayro/ui";
import { AccountNavBar } from "@/features/auth/nav";
import { SituationProgress } from "./SituationProgress";
import { StepNotice } from "./StepNotice";
import { GenerateQuotaHint, type GenerateQuota } from "./GenerateQuotaHint";
import { useStepStage } from "./useStepStage";
import { stepGateClass } from "./gate-class";

export interface SituationStepShellProps {
  stepNumber: number;
  totalSteps: number;
  /** 다음 버튼 위 안내(실패 · 만료, issue #341). */
  notice?: string | null;
  /** 다음 버튼 바로 위 "오늘 코스 만들기 남은 n회"(시안 29). 없으면 그리지 않는다. */
  generateQuota?: GenerateQuota;
  nextLabel: ReactNode;
  nextDisabled: boolean;
  onNext: () => void;
  onBack?: () => void;
  /** 메뉴 로그인 직전 호출(흐름 스냅샷 인계, issue #181). */
  onBeforeLogin?: () => void;
  className?: string;
  children: ReactNode;
}

/**
 * 상황입력 단계 화면 공통 틀 — 계정 상단바 · 진행 표시 · 하단 다음 버튼(지역 · 시간 · 목적).
 * 단계 이동(F, D-20): 헤더 · 하단 버튼은 고정(글자만 바뀜), 본문 내용만 젖혀지며 바뀐다 · 진행 막대 420ms · n/3 굴림.
 */
export function SituationStepShell({
  stepNumber,
  totalSteps,
  notice,
  generateQuota,
  nextLabel,
  nextDisabled,
  onNext,
  onBack,
  onBeforeLogin,
  className,
  children,
}: SituationStepShellProps) {
  const { attach, className: stageClassName, fromProgress } = useStepStage(stepNumber);

  return (
    <AppShell
      bleed
      nav={<AccountNavBar onBack={onBack} onBeforeLogin={onBeforeLogin} />}
      footer={
        <BottomActionBar>
          {notice ? <StepNotice message={notice} /> : null}
          {generateQuota ? <GenerateQuotaHint {...generateQuota} /> : null}
          <Button
            variant="primary"
            size="lg"
            fullWidth
            disabled={nextDisabled}
            onClick={onNext}
            className={stepGateClass}
          >
            {nextLabel}
          </Button>
        </BottomActionBar>
      }
      className={cn("flex flex-col", className)}
    >
      <SituationProgress current={stepNumber} total={totalSteps} from={fromProgress} />
      <div ref={attach} className={stageClassName}>
        {children}
      </div>
    </AppShell>
  );
}
