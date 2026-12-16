"use client";

import { useEffect } from "react";
import { useToast, type ToastVariant } from "@dayro/ui";

/**
 * 진입 시 한 번 띄우는 안내 토스트 상태 (`NoticeToast` 전용).
 * 띄운 뒤 `clearQueryKey` 쿼리를 주소에서 지워 새로고침해도 다시 뜨지 않게 한다.
 * state 는 null 로 넘긴다 — Next 가 내부 기록(`__NA`)으로 보고 라우터 동기화를 건너뛰지 않게(Next 네이티브 history 연동).
 * @param message 보여 줄 문구. 없으면 띄우지 않는다.
 * @param variant 토스트 종류.
 * @param clearQueryKey 띄운 뒤 지울 쿼리 키.
 */
export function useNoticeToast(message: string | undefined, variant: ToastVariant, clearQueryKey?: string) {
  const { toast, visible, show } = useToast();

  useEffect(() => {
    if (!message) return;
    show(message, variant);
    if (!clearQueryKey) return;
    const url = new URL(window.location.href);
    if (!url.searchParams.has(clearQueryKey)) return;
    url.searchParams.delete(clearQueryKey);
    window.history.replaceState(null, "", `${url.pathname}${url.search}${url.hash}`);
  }, [message, variant, clearQueryKey, show]);

  return { toast, visible };
}
