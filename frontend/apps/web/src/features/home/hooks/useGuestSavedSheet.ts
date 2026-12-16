"use client";

import { useCallback, useState } from "react";

/** 비회원 "찜한 코스" 로그인 시트 열림 상태(issue #530 D-06). */
export function useGuestSavedSheet() {
  const [open, setOpen] = useState(false);
  const show = useCallback(() => setOpen(true), []);
  const close = useCallback(() => setOpen(false), []);
  return { open, show, close };
}
