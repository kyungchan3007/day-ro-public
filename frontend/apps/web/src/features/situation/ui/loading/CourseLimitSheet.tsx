"use client";

import { useId } from "react";

import { buttonClassName, cn } from "@dayro/ui";
import { situationStatic } from "@/shared/static/situation";
import { BottomSheet } from "@/shared/ui/sheet";

import { useCourseLimitSheet } from "../../hooks/useCourseLimitSheet";
import styles from "./css/CourseLimitSheet.module.css";

export interface CourseLimitSheetProps {
  /** 오늘 코스 만들기가 끝났고 다른 코스 보기가 남아 시트를 띄울 때. */
  open: boolean;
  /** 마지막 코스의 다른 코스 보기 남은 횟수. */
  remainingRetries: number;
  /** 다른 코스도 볼래 → 마지막 결과. */
  onContinue: () => void;
  /** 그만 볼래 · 바깥 · ESC · 아래로 끌기 → 홈. */
  onStop: () => void;
}

/**
 * 오늘 코스 만들기 끝 시트 (features/situation, 시안 29-02).
 * 만드는 중 화면 위로 올라온다(모션 규칙 G — 공용 바텀시트). 고르면 시트가 내려간 뒤 이동한다.
 */
export function CourseLimitSheet({ open, remainingRetries, onContinue, onStop }: CourseLimitSheetProps) {
  const copy = situationStatic.loading.limitSheet;
  const descriptionId = useId();
  const sheet = useCourseLimitSheet(open, onContinue, onStop);

  return (
    <BottomSheet
      open={sheet.open}
      onClose={sheet.onStop}
      onDragClose={sheet.onStop}
      title={copy.title}
      describedBy={descriptionId}
    >
      <p id={descriptionId} className={styles.body}>
        {copy.bodyPrefix}
        <b className={styles.count}>{remainingRetries}</b>
        {copy.bodySuffix}
      </p>
      <div className="flex flex-col gap-2">
        <button
          type="button"
          className={cn(buttonClassName({ variant: "primary", size: "lg", fullWidth: true }))}
          onClick={sheet.onContinue}
        >
          {copy.continueLabel}
        </button>
        <button
          type="button"
          className={cn(buttonClassName({ variant: "secondary", size: "lg", fullWidth: true }))}
          onClick={sheet.onStop}
        >
          {copy.stopLabel}
        </button>
      </div>
    </BottomSheet>
  );
}
