"use client";

import { Toast, type ToastVariant } from "@dayro/ui";
import { ToastViewport } from "./ToastViewport";
import { useNoticeToast } from "./useNoticeToast";

interface NoticeToastProps {
  /** 보여 줄 문구. 없으면 아무것도 띄우지 않는다. */
  message?: string;
  variant?: ToastVariant;
  /** 띄운 뒤 주소에서 지울 쿼리 키. 새로고침해도 같은 안내가 다시 뜨지 않게 한다. */
  clearQueryKey?: string;
}

/**
 * 화면 진입 시 한 번 띄우는 안내 토스트 (로그인 안내 · 저장 목록 삭제 안내 공용).
 * 문구는 호출부가 쿼리 코드를 정해진 문구로 바꿔 넘긴다 — 자유 문구 쿼리는 받지 않는다.
 */
export function NoticeToast({ message, variant = "info", clearQueryKey }: NoticeToastProps) {
  const { toast, visible } = useNoticeToast(message, variant, clearQueryKey);

  if (!visible || !toast) return null;

  return (
    <ToastViewport>
      <Toast message={toast.message} variant={toast.variant} />
    </ToastViewport>
  );
}
