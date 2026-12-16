"use client";

import { NoticeToast } from "@/shared/ui";
import { getLoginNoticeMessage } from "../model/oauth";

export interface LoginNoticeToastProps {
  notice?: string;
}

/**
 * 로그인 화면 전용 일회성 성공 토스트.
 */
export function LoginNoticeToast({ notice }: LoginNoticeToastProps) {
  return <NoticeToast message={getLoginNoticeMessage(notice) ?? undefined} variant="success" />;
}
