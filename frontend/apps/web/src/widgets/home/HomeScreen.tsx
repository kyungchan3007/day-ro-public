import { Suspense } from "react";

import { AppShell } from "@/shared/ui/layout";
import { HomeBottomBar, HomeEntryPresetReset, HomeHeading, HomeNeighborhoodCoverflow, HomePurposes } from "@/features/home";
import { getHomeNeighborhoods } from "@/features/home/server";
import { AccountNavBar } from "@/features/auth/nav";
import { MemberBirthYearCheck } from "@/features/auth/birth-year";
import { KakaoLoginForm } from "@/features/auth";
import { ROUTES } from "@/shared/config/routes";
import { authStatic } from "@/shared/static/auth";
import { WebVitalsLogger } from "@/shared/observability";
import styles from "./css/HomeScreen.module.css";

/**
 * 홈(루트) 화면 (widgets/home) — 2026-12 디자인 개편(D-35~D-43 · D-70~D-74).
 *
 *   - 헤더(로고 · 메뉴)는 고정, 그 아래 칸만 스크롤(AppShell main).
 *   - 스크롤 칸: 제목 + 인기 동네 커버플로우 → "어떤 만남인가요?" 목적 카드.
 *   - 맨 아래 고정(AppShell footer): 하단 바(코스 만들기 · 찜한 코스)만.
 *     공용 푸터(정책 링크 · 저작권)는 홈에서 뺐다 — 사이드 메뉴 맨 아래에 있다(2026-12-12, 데스크톱 포함).
 *   - 인기 동네만 Suspense 로 흘려보낸다. 받는 동안은 같은 자리에 빈 카드(빛)를 그린다.
 */
export interface HomeScreenProps {
  /**
   * 첫 동네 사진을 우선 로드할지. 기본 true(회원 홈 · LCP).
   * 비회원 `/` 는 시작 화면과 함께 숨긴 채 내려오므로 false → 지연 로드(숨은 동안 받지 않음, issue #244).
   */
  imagePriority?: boolean;
  /** 회원 홈이면 true — 출생연도가 비어 있을 때 생년월일 시트를 띄운다(2026-12-10). 비회원 홈은 false. */
  memberChecks?: boolean;
}

async function NeighborhoodsSection({ imagePriority }: { imagePriority: boolean }) {
  const neighborhoods = await getHomeNeighborhoods();
  // 인기 동네를 못 받으면 동네 칸 없이 제목 + 목적 칸(D-72).
  if (neighborhoods.length === 0) return <HomeHeading />;
  return <HomeNeighborhoodCoverflow neighborhoods={neighborhoods} imagePriority={imagePriority} />;
}

export function HomeScreen({ imagePriority = true, memberChecks = false }: HomeScreenProps = {}) {
  return (
    <AppShell
      bleed
      nav={<AccountNavBar logoAlign="start" />}
      footer={
        <HomeBottomBar
          // 비회원 홈: "찜한 코스"는 로그인 시트(issue #530 D-06). 로그인 뒤 찜한 코스로 돌아온다.
          guestLoginAction={
            memberChecks ? undefined : (
              <KakaoLoginForm label={authStatic.login.kakaoButtonLabel} next={ROUTES.saved} size="lg" />
            )
          }
        />
      }
      className={styles.screen}
    >
      {memberChecks ? <MemberBirthYearCheck /> : null}
      {process.env.NODE_ENV === "development" ? <WebVitalsLogger route="home" /> : null}
      <HomeEntryPresetReset />
      {/* 받는 동안 같은 자리에 빈 카드 5장(빛) — 아래 칸이 밀리지 않는다 */}
      <Suspense fallback={<HomeNeighborhoodCoverflow neighborhoods={null} />}>
        <NeighborhoodsSection imagePriority={imagePriority} />
      </Suspense>
      <HomePurposes />
    </AppShell>
  );
}
