import { ROUTES } from "@/shared/config/routes";
/**
 * 사이트 공통 정적 콘텐츠 (SSR 렌더 대상).
 * 홈 · 시작 화면 하단 푸터의 정책 링크 + 저작권(issue #230 에서 home 에서 옮김).
 */

/** 입력 칸 라벨 옆 "필수" 표시 — 코스 저장 시트 · 문의하기가 함께 쓴다(시안 15 · 22). */
export const siteFormStatic = {
  required: "필수",
} as const;

/** 정책 페이지 링크 단일 출처 — 푸터 · 로그인 약관 안내가 함께 쓴다(issue #229). */
export const sitePolicyLinks = {
  terms: { label: "이용약관", href: ROUTES.terms },
  privacy: { label: "개인정보처리방침", href: ROUTES.privacy },
} as const;

/**
 * 사이트 기본 메타(제목 · 설명 · 링크 미리보기). 루트 레이아웃과 코스 공유 미리보기가 함께 쓴다.
 * og 이미지(1200×630, 2026-11-20 시안 승인)는 링크를 공유할 때 카카오톡 · 메신저 미리보기에 뜬다.
 * 코스 공유 링크(`/share/course/`)는 자기 코스 카드 이미지로 덮어쓴다.
 */
export const siteMeta = {
  /** 미리보기 사이트 이름(og:site_name). */
  name: "데이로",
  title: "Dayro",
  description: "우리에게 맞는 데이트 코스를 한 번에",
  /** og 이미지 · 주소를 절대 경로로 만들 기본 출처(APP_ORIGIN 이 없을 때). */
  origin: "https://example.invalid",
  ogImage: {
    path: "/og/dayro.jpg",
    width: 1200,
    height: 630,
    alt: "데이로 — 우리에게 맞는 데이트 코스를 한 번에",
  },
} as const;

export const siteStatic = {
  footer: {
    // 각 링크는 정적 라우트(SSG)로 연결된다.
    links: [
      sitePolicyLinks.terms,
      sitePolicyLinks.privacy,
      { label: "FAQ", href: ROUTES.faq },
    ],
    copyright: "© 2026 Dayro. All rights reserved.",
  },
} as const;
