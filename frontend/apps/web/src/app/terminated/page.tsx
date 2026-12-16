import { TerminatedStorageCleanup } from "@/features/auth";
import type { Metadata } from "next";

import { authStatic } from "@/shared/static/auth";
import { TerminatedScreen } from "@/widgets/auth";

export const metadata: Metadata = {
  title: authStatic.termination.terminated.metaTitle,
  robots: { index: false },
};

/**
 * 이용계약 해지 안내 (이용약관 제8조, issue #391 PR4).
 * 로그인 콜백 · 세션 갱신이 `MEMBER_TERMINATED` 를 받으면 인증 쿠키를 지우고 이곳으로 보낸다.
 */
export default function TerminatedPage() {
  return <TerminatedScreen><TerminatedStorageCleanup /></TerminatedScreen>;
}
