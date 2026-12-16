"use client";

import dynamic from "next/dynamic";
import { renderToast } from "@dayro/ui";

import { ROUTES } from "@/shared/config/routes";
import { ToastViewport } from "@/shared/ui";

import { useBirthYearSheet } from "../../hooks/birth-date/useBirthYearSheet";
import { buildUnder14NoticePath } from "../../model/age-check";

// 시트 · 입력 칸은 띄울 때만 받는다 — 회원 홈 첫 로드(LCP)에 섞지 않는다.
const BirthYearSheet = dynamic(() => import("./BirthYearSheet").then((m) => m.BirthYearSheet), { ssr: false });

/**
 * 회원 홈 진입 시 출생연도 확인 (features/auth, 2026-12-10).
 * 화면을 그린 뒤 회원 정보를 조회해 출생연도가 비어 있으면 생년월일 시트를 띄운다. 그 밖에는 아무것도 그리지 않는다.
 * 저장이 끝나면 시트를 닫고 "저장했어요" 토스트를 띄운다.
 * 만 14세 미만(403)이면 BFF 가 이미 로그아웃 · 미만 표시를 마쳤으므로, 화면 상태를 모두 버리도록 안내로 전체 이동한다(issue #515 D-08).
 */
export function MemberBirthYearCheck() {
  const { open, shown, dismiss, complete, toast } = useBirthYearSheet();
  if (!shown) return null;

  return (
    <>
      <BirthYearSheet
        open={open}
        onDone={complete}
        onDismiss={dismiss}
        onUnder14={() => window.location.replace(buildUnder14NoticePath(ROUTES.home))}
      />
      <ToastViewport>{renderToast(toast)}</ToastViewport>
    </>
  );
}
