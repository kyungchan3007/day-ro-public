import { StorageReset, TerminationNotice } from "@/features/auth/shell";
import { AnalyticsTracker } from "@/shared/analytics/runtime/client";
import { AuthEventTracker } from "@/features/auth/analytics";
import { GuestVisitGuard, GuestVisitTracker } from "@/features/onboarding/visit";
import { Suspense } from "react";
import type { Metadata } from "next";
import { siteMeta } from "@/shared/static/site";
import { ServiceWorkerRegister } from "@/shared/ui/offline";
import { getConfiguredAppOrigin } from "@/shared/api/auth/server-auth-cookies";
// 기본 글꼴 Pretendard(web · admin 공용, 동적 서브셋) — 글꼴 이름은 @dayro/ui/theme.css --font-sans
import "@dayro/ui/font.css";
import "./globals.css";

// 링크 미리보기(og) 기본값 — 공유한 링크에 데이로 카드가 뜬다(2026-11-20). og 주소는 metadataBase 로 절대 경로가 된다.
// 파일 방식(opengraph-image.*)은 하위 페이지 설정보다 우선해 코스 공유 카드까지 덮으므로 쓰지 않는다.
const ogImage = { url: siteMeta.ogImage.path, width: siteMeta.ogImage.width, height: siteMeta.ogImage.height, alt: siteMeta.ogImage.alt };

export const metadata: Metadata = {
  // 형식이 틀린 APP_ORIGIN 은 무시한다(getConfiguredAppOrigin 이 검증).
  metadataBase: new URL(getConfiguredAppOrigin() ?? siteMeta.origin),
  title: siteMeta.title,
  description: siteMeta.description,
  openGraph: {
    type: "website",
    siteName: siteMeta.name,
    title: siteMeta.title,
    description: siteMeta.description,
    locale: "ko_KR",
    images: [ogImage],
  },
  twitter: {
    card: "summary_large_image",
    title: siteMeta.title,
    description: siteMeta.description,
    images: [ogImage],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="ko"
      // <head> guard 가 그리기 전에 data-guest-visit 을 건다(issue #244) — 서버 HTML 과 다른 속성은 의도된 것
      suppressHydrationWarning
      className="h-full antialiased"
    >
      <head>
        {/* 이번 탭 둘러보기 중인지 그리기 전에 판단 — 비회원 `/` 의 홈 · 시작 화면 선택 (issue #244) */}
        <GuestVisitGuard />
      </head>
      <body className="min-h-full flex flex-col">
        <Suspense fallback={null}>
          <AnalyticsTracker />
          <AuthEventTracker />
          <TerminationNotice />
          <StorageReset />
        </Suspense>
        <GuestVisitTracker />
        {/* 끊긴 채 화면을 넘길 때 브라우저 화면 대신 앱 끊김 화면(시안 30 · issue #544) */}
        <ServiceWorkerRegister />
        {children}
      </body>
    </html>
  );
}
