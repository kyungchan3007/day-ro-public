"use client";

import { useCallback, useState } from "react";
import { useToast, type ToastDisplay } from "@dayro/ui";

import { STORAGE_KEYS } from "@/shared/config/storage-keys";
import { authStatic } from "@/shared/static/auth";
import { safeStorage } from "@/shared/lib/safe-storage";

import { shouldOpenBirthYearSheet } from "../../model/birth-year-sheet";
import { useAuthSession } from "../useAuthSession";

const DISMISSED_VALUE = "1";

function readDismissed(): boolean {
  return safeStorage.read("sessionStorage", STORAGE_KEYS.birthYearSheetDismissed) === DISMISSED_VALUE;
}

export interface UseBirthYearSheetResult {
  open: boolean;
  /** 시트를 그려 둘지. 한 번 열린 뒤에는 닫혀도 내려가는 동작이 끝나도록 남긴다. */
  shown: boolean;
  /** "다음에 할게요" · 바깥 누름 · ESC — 이 탭에서는 다시 띄우지 않는다(값만 기록, 생년월일은 남기지 않음). */
  dismiss: () => void;
  /** 등록 끝(이미 등록됨 · 서버 기능 꺼짐 포함) — 닫고 "저장했어요" 토스트를 띄운다. 서버가 이제 false 를 주므로 기록은 필요 없다. */
  complete: () => void;
  /** 저장 완료 토스트 표시 상태. */
  toast: ToastDisplay;
}

/**
 * 홈 생년월일 시트 상태 훅 (features/auth, 2026-12-10).
 * 화면을 그린 뒤 BFF `/api/auth/me` 로 회원 정보를 조회하고 `shouldOpenBirthYearSheet` 로 열지 정한다.
 * 이 탭에서 이미 닫았으면 조회하지 않는다. 조회 실패는 조용히 넘긴다(시트를 띄우지 않음).
 */
export function useBirthYearSheet(): UseBirthYearSheetResult {
  // 서버 렌더에는 저장소가 없어 false — 조회 중에는 어차피 그리지 않으므로 화면이 어긋나지 않는다.
  const [dismissedAtMount] = useState(readDismissed);
  const [closed, setClosed] = useState(false);
  const session = useAuthSession({ enabled: !dismissedAtMount });

  const dismiss = useCallback(() => {
    safeStorage.write("sessionStorage", STORAGE_KEYS.birthYearSheetDismissed, DISMISSED_VALUE);
    setClosed(true);
  }, []);
  const { display: toast, show } = useToast();
  const complete = useCallback(() => {
    setClosed(true);
    show(authStatic.birthYear.savedToast, "success");
  }, [show]);

  const open = !session.loading && !closed && shouldOpenBirthYearSheet(session, dismissedAtMount);
  // 닫기(dismiss · complete)는 열린 시트에서만 불리므로, closed 면 한 번 열렸던 것이다.
  return { open, shown: open || closed, dismiss, complete, toast };
}
