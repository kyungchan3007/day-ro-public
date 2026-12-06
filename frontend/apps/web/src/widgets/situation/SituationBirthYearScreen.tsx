"use client";

import { useId } from "react";

import { BottomActionBar, AppShell, Container } from "@/shared/ui";
import { Button } from "@dayro/ui";
import { AccountNavBar } from "@/features/auth/nav";
import { BirthYearForm, useBirthYearForm } from "@/features/auth/birth-year";
import { authStatic } from "@/shared/static/auth";
import { StepHeading } from "./StepHeading";
import styles from "./css/SituationBirthYearScreen.module.css";

export interface SituationBirthYearScreenProps {
  /** 등록이 끝났을 때(이미 등록됨 · 서버 기능 꺼짐 포함) — 코스 생성으로. */
  onRegistered: () => void;
  /** 만 14세 미만(403) — 가입 확인과 같은 차단 화면으로. */
  onUnder14: () => void;
  /** "다음에 할게요" — 이번 코스는 주류 업종 없이 만든다. */
  onSkip: () => void;
  onBack: () => void;
}

/**
 * 코스 생성 직전 기존 회원 생년월일 화면 (widgets/situation, 백엔드 #458 · 2026-12-05 시안).
 * 서버가 출생연도를 받아야 한다고 알릴 때(`birthYearRequired`)만 확인 단계에서 한 번 뜬다. 진행바는 두지 않는다.
 */
export function SituationBirthYearScreen({ onRegistered, onUnder14, onSkip, onBack }: SituationBirthYearScreenProps) {
  const copy = authStatic.birthYear;
  const formId = useId();
  const form = useBirthYearForm({ onDone: onRegistered, onUnder14 });

  return (
    <AppShell
      bleed
      nav={<AccountNavBar onBack={onBack} />}
      footer={
        <BottomActionBar>
          <Button type="submit" form={formId} variant="primary" size="lg" fullWidth disabled={form.submitDisabled}>
            {form.pending ? copy.pendingLabel : copy.submitLabel}
          </Button>
          <button type="button" onClick={onSkip} disabled={form.pending} className={`${styles.skip} focus-ring`}>
            {copy.skipLabel}
          </button>
        </BottomActionBar>
      }
      className={styles.screen}
    >
      <Container className={styles.content}>
        <StepHeading className={styles.heading}>{copy.title}</StepHeading>
        <p className={styles.subtitle}>{copy.subtitle}</p>
        <BirthYearForm id={formId} form={form} className={styles.form} />
      </Container>
    </AppShell>
  );
}
