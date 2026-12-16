"use client";

import { useId } from "react";

import { BottomSheet } from "@/shared/ui/sheet";
import { authStatic } from "@/shared/static/auth";
import { Button } from "@dayro/ui";

import { useBirthYearForm } from "../../hooks/birth-date/useBirthYearForm";
import { BirthYearForm } from "./BirthYearForm";
import styles from "../css/BirthYearSheet.module.css";

export interface BirthYearSheetProps {
  open: boolean;
  /** 등록 끝(이미 등록됨 · 서버 기능 꺼짐 포함). */
  onDone: () => void;
  /** "다음에 할게요" · 바깥 누름 · ESC. 보내는 중에는 닫지 않는다. */
  onDismiss: () => void;
  /** 만 14세 미만(403) — 만 14세 미만 안내로(issue #515 D-08). */
  onUnder14: () => void;
}

/**
 * 홈 첫 진입 기존 회원 생년월일 시트 (features/auth 조각, 백엔드 #458 · 2026-12-10 시안).
 * 출생연도가 없으면 주류 관련 장소가 추천되지 않는다고 알리고, 시트 안에서 바로 입력받는다.
 * 칸 · 검사 · 오류 문구는 가입 확인과 같은 `BirthYearForm`(숫자만 입력, 연 · 월 · 일 검사)을 쓴다.
 */
export function BirthYearSheet({ open, onDone, onDismiss, onUnder14 }: BirthYearSheetProps) {
  const copy = authStatic.birthYear;
  const formId = useId();
  const descriptionId = useId();
  const form = useBirthYearForm({ onDone, onUnder14 });
  const close = () => {
    if (!form.pending) onDismiss();
  };

  return (
    <BottomSheet open={open} onClose={close} title={copy.title} describedBy={descriptionId}>
      <p id={descriptionId} className={styles.description}>
        {copy.description}
      </p>
      <BirthYearForm id={formId} form={form} />
      <div className={styles.actions}>
        <Button type="submit" form={formId} variant="primary" size="lg" fullWidth disabled={form.submitDisabled}>
          {form.pending ? copy.pendingLabel : copy.submitLabel}
        </Button>
        <button type="button" onClick={close} disabled={form.pending} className={`${styles.skip} focus-ring`}>
          {copy.skipLabel}
        </button>
      </div>
    </BottomSheet>
  );
}
