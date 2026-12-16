import { ROUTES } from "@/shared/config/routes";
/**
 * home 도메인 정적 콘텐츠 (SSR 렌더 대상).
 * 2026-12 디자인 개편 홈(D-35~D-43 · D-70~D-74) 문구 · 링크. 사진 · 아이콘은 features/home 이 가진다.
 */
const COURSE_NEW_HREF = ROUTES.courseNew; // 상황입력 플로우 진입

export const homeStatic = {
  /** 제목 — 부제 없음(D-35). */
  heading: "오늘은 어디서\n만날까요?",
  neighborhoods: {
    /** 동네 칸 이름(읽기 프로그램용). */
    label: "인기 동네",
    /** 카드 안 버튼(D-72). 누르면 그 동네가 지역 단계 기본값. */
    cta: "이 동네로 코스",
    href: COURSE_NEW_HREF,
    /** 사진을 다 받기 전에 넘기려 할 때(D-71). */
    loading: "동네를 불러오고 있어요",
  },
  purposes: {
    heading: "어떤 만남인가요?",
    label: "목적으로 코스 만들기",
    href: COURSE_NEW_HREF,
    /** 순서 = 화면 순서. 아이콘은 entities/course `PURPOSE_ICON`(D-12). */
    items: [
      { purpose: "date", label: "데이트", subtitle: "연인과 데이트 코스" },
      { purpose: "blind", label: "소개팅", subtitle: "첫 만남 코스" },
      { purpose: "friends", label: "친구와 놀기", subtitle: "친구와 노는 코스" },
      { purpose: "anniversary", label: "기념일", subtitle: "특별한 날 코스" },
    ],
  },
  /** 하단 바 두 버튼(D-73). */
  actions: {
    create: { label: "코스 만들기", href: COURSE_NEW_HREF },
    saved: { label: "찜한 코스", href: ROUTES.saved },
  },
  /** 비회원이 "찜한 코스"를 눌렀을 때 시트(issue #530 D-06, 사용자 문구). 카카오 버튼 문구는 로그인 문구를 쓴다. */
  savedLoginSheet: {
    title: "로그인이 필요한 서비스입니다",
    continueLabel: "계속 둘러보기",
  },
} as const;
