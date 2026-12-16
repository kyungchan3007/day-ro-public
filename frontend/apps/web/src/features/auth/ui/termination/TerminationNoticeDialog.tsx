"use client";

import Link from "next/link";

import { authStatic } from "@/shared/static/auth";
import { ConfirmDialog } from "@dayro/ui";

export interface TerminationNoticeDialogProps {
  open: boolean;
  /** 화면 표기용 해지 예정 일시(KST, 형식은 로직 쪽에서 맞춘다). */
  scheduledAtText: string;
  /** 운영자가 남긴 해지 사유. 없으면 줄을 숨긴다. */
  reason?: string | null;
  /** 확인 · 바깥 클릭 · Esc 로 닫는다. 다시 띄울지는 호출 쪽이 정한다. */
  onClose: () => void;
}

/**
 * 이용계약 해지 예정 사전 통지 팝업 (features/auth 조각, 이용약관 제8조 ①, issue #391 PR4).
 * 렌더만 맡는다. 언제 띄울지 · 날짜 형식 · 닫힘 기억은 훅 / 모델이 정한다.
 * 이의 제기는 FAQ 문의하기 링크로 받는다(제8조 ②). 공용 ConfirmDialog 를 써서 버튼은 "확인" 하나다.
 */
export function TerminationNoticeDialog({ open, scheduledAtText, reason, onClose }: TerminationNoticeDialogProps) {
  const { contactHref, notice: copy } = authStatic.termination;

  return (
    <ConfirmDialog
      open={open}
      onClose={onClose}
      title={copy.title}
      body={
        <div className="text-left">
          <p>{copy.body}</p>
          <dl className="mt-3 rounded-lg bg-surface-subtle px-3 py-2.5 text-label leading-relaxed">
            <div className="flex gap-2">
              <dt className="shrink-0 font-bold text-text-strong">{copy.scheduledLabel}</dt>
              <dd className="text-text-secondary">{scheduledAtText}</dd>
            </div>
            {reason ? (
              <div className="mt-1 flex gap-2">
                <dt className="shrink-0 font-bold text-text-strong">{copy.reasonLabel}</dt>
                <dd className="break-keep text-text-secondary">{reason}</dd>
              </div>
            ) : null}
          </dl>
          <p className="mt-3">
            {copy.contactPrefix}
            <Link href={contactHref} onClick={onClose} className="font-semibold text-text-strong underline focus-ring">
              {copy.contactLabel}
            </Link>
            {copy.contactSuffix}
          </p>
        </div>
      }
      confirmLabel={copy.confirmLabel}
      onConfirm={onClose}
    />
  );
}
