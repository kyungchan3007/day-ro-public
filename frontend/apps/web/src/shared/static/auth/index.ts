/**
 * auth 도메인 정적 콘텐츠 (SSR 렌더 대상).
 * 로그인 화면 등에서 소비하는 고정 텍스트를 컴포넌트와 분리해 관리한다.
 */
import { sitePolicyLinks } from "../site";
import { ROUTES } from "@/shared/config/routes";

/** 생년월일을 묻는 제목 — 회원 생년월일 시트 · 둘러보기 생년월일 단계(issue #515 D-01)가 함께 쓴다. */
const BIRTH_DATE_TITLE = "생년월일을 알려 주세요";

export const authStatic = {
  login: {
    /** 인트로 카피(줄바꿈은 whitespace-pre-line 로 렌더). */
    intro: {
      title: "우리에게 맞는\n데이트 코스를 한 번에",
      subtitle: "시간, 지역, 목적만 입력하면\n상황에 맞는 데이트 코스를 추천해드려요",
    },
    /** 카카오 규정상 "카카오 로그인" 또는 "로그인"만 허용. */
    kakaoButtonLabel: "카카오 로그인",
    /** 카카오 로그인 아래 홈으로 가는 글자(issue #530 D-07, 시안 27 B안). */
    homeLabel: "홈으로",
    terms: {
      prefix: "로그인하면 ",
      // 정책 링크는 site 와 같은 출처(issue #229). 이용약관만 로그인 안내에서 "서비스 이용약관"으로 부른다.
      service: { label: "서비스 이용약관", href: sitePolicyLinks.terms.href },
      separator: " 및 ",
      privacy: sitePolicyLinks.privacy,
      suffix: "에 동의하게 됩니다.",
    },
  },
  /**
   * 생년월일 연 · 월 · 일 세 칸 입력(2026-12-05). 가입 확인 · 기존 회원 생년월일 화면이 함께 쓴다.
   * 안내 문구는 2026-11-19 시안 승인 문구에서 "8자리"만 세 칸에 맞게 바꿨다.
   */
  birthDate: {
    legend: "생년월일",
    parts: {
      /** label = 화면낭독기 이름, short = 칸 안 왼쪽에 보이는 라벨. */
      year: { label: "출생 연도", short: "연도", placeholder: "YYYY" },
      month: { label: "출생 월", short: "월", placeholder: "MM" },
      day: { label: "출생 일", short: "일", placeholder: "DD" },
    },
    /** 칸 오른쪽 목록 버튼(화면낭독기용, 앞에 칸 이름이 붙는다). */
    openListLabel: "목록 열기",
    errors: {
      empty: "생년월일을 입력해 주세요.",
      incomplete: "연 · 월 · 일을 모두 입력해 주세요.",
      not_exist: "없는 날짜예요. 다시 확인해 주세요.",
      future: "오늘 이후 날짜는 입력할 수 없어요.",
    },
  },
  /** 기존 회원 생년월일 시트(홈 첫 진입, 백엔드 #458 · 2026-12-10 시안). */
  birthYear: {
    title: BIRTH_DATE_TITLE,
    description: "생년월일이 없으면 술집 · 바 · 클럽 같은\n주류 관련 장소는 추천되지 않아요.",
    help: "성인 확인에만 쓰고, 출생연도만 저장해요.",
    submitLabel: "확인",
    pendingLabel: "확인 중…",
    skipLabel: "다음에 할게요",
    /** 등록 성공 토스트 */
    savedToast: "생년월일을 저장했어요.",
    errors: {
      invalid: "생년월일을 다시 확인해 주세요.",
      login_required: "로그인이 풀렸어요. 다시 로그인해 주세요.",
      failed: "확인하지 못했어요. 잠시 후 다시 시도해 주세요.",
    },
  },
  /** 만 14세 확인 화면 문구(issue #324). 부제는 두지 않는다(issue #515 D-11). */
  ageCheck: {
    metaTitle: "연령 확인 · Dayro",
    title: "만 14세 이상인가요?",
    confirmLabel: "네, 만 14세 이상이에요",
    underLabel: "아니요, 만 14세 미만이에요",
    alreadyMemberLabel: "이미 회원이에요",
    /** 화면 위 왼쪽 ‹ 이전(issue #528 D-75) 읽기 이름. */
    backLabel: "이전",
    confirmRequiredNotice: "가입 기록이 없어요. 만 14세 이상인지 먼저 확인해 주세요.",
    /** 로그인 진입 가입 확인(생년월일 + 약관 동의, issue #391). */
    signup: {
      title: "가입 전에 확인해 주세요",
      birthDateHelp: "만 14세 확인에 쓰고, 출생연도만 저장해요.",
      agreementsLegend: "약관 동의",
      agreeAllLabel: "전체 동의",
      requiredPrefix: "[필수]",
      termsLabel: "이용약관",
      privacyLabel: "개인정보 처리방침",
      viewLabel: "보기",
      submitLabel: "동의하고 카카오로 계속하기",
      confirmRequiredNotice: "가입 기록이 없어요. 생년월일 확인과 약관 동의를 먼저 해 주세요.",
      verificationExpiredNotice: "확인 시간이 지났어요. 생년월일을 다시 입력해 주세요.",
      errors: {
        birth_date_invalid: "생년월일을 다시 확인해 주세요.",
        agreement_required: "필수 항목에 모두 동의해 주세요.",
        verification_failed: "확인하지 못했어요. 잠시 후 다시 시도해 주세요.",
      },
    },
    /** 둘러보기 "네" 다음 생년월일 단계(issue #515 D-01). 회원 생년월일 시트와 같은 제목 · 버튼 문구. */
    birthDate: {
      title: BIRTH_DATE_TITLE,
    },
    /** 만 14세 미만 안내(issue #515 D-06 · D-10, 사용자 2026-12-12 확정). 막는 화면이 아니다. */
    under14: {
      /** 줄은 "\n" 에서만 바뀐다(단어 중간 "장소 / 를" 끊김 방지, #528). */
      title: "만 19세 미만은 주류 · 성인 관련\n장소를 추천하지 않아요",
      continueLabel: "계속하기",
      /** "다시 확인" 대신(issue #530 D-04, 사용자 문구). */
      contactLabel: "관리자에게 문의하기",
    },
  },
  /** 햄버거 계정 메뉴 문구 (프로필은 로그인 연동 전까지 placeholder). */
  menu: {
    profileName: "게스트님",
    avatarInitial: "G",
    savedCourses: "찜한 코스",
    myInfo: "내 정보",
    login: "로그인",
    /** 로그아웃 확인 모달 문구. */
    logout: {
      title: "로그아웃 하시겠어요?",
      cancel: "취소",
      confirm: "로그아웃",
      pending: "로그아웃 중…",
      error: "로그아웃에 실패했어요. 잠시 후 다시 시도해주세요.",
    },
  },
  /** 회원탈퇴 흐름 문구 (줄바꿈은 whitespace-pre-line 로 렌더). */
  /**
   * 이용계약 해지 안내(이용약관 제8조, issue #391 PR4). 문서 기준: 정지 없이 해지만, 사전 통지는 서비스 안 안내,
   * 이의 제기는 FAQ 문의하기.
   */
  termination: {
    /** 이의 제기 접수 경로(이용약관 제8조 ②). */
    contactHref: ROUTES.faqContact,
    /** A: 해지 예정 사전 통지 팝업(해지 예정 일시 · 사유는 백엔드 값). */
    notice: {
      title: "이용계약 해지 예정 안내",
      body: "이용약관 제7조 위반으로 아래 일시에 이용계약이 해지될 예정이에요.",
      scheduledLabel: "해지 예정",
      reasonLabel: "사유",
      contactPrefix: "이의가 있으면 해지 전까지 ",
      contactLabel: "FAQ 문의하기",
      contactSuffix: "로 알려 주세요.",
      confirmLabel: "확인",
    },
    /** B: 해지된 계정 안내 화면(해지 응답에는 사유가 없어 일반 문구). */
    terminated: {
      metaTitle: "이용계약 해지 안내 · Dayro",
      title: "이용계약이 해지된 계정이에요",
      body: "이용약관 제8조에 따라 이용계약이 해지되었어요.\n이의가 있으면 FAQ 문의하기로 알려 주세요.",
      contactLabel: "문의하기",
      homeLabel: "처음으로",
    },
  },
  withdraw: {
    navTitle: "회원탈퇴",
    title: "데이로를 탈퇴하려는 이유가\n무엇인가요?",
    sub: "복수 선택 가능",
    options: [
      { value: "freq", label: "이용 빈도가 낮아요" },
      { value: "bug", label: "오류가 자주 발생해요" },
      { value: "course", label: "원하는 데이트 코스를 추천받지 못했어요" },
      { value: "rejoin", label: "다시 가입하고 싶어요" },
      { value: "etc", label: "직접 입력" },
    ],
    etcPlaceholder: "탈퇴 이유를 자유롭게 입력해주세요",
    nextLabel: "다음",
    confirm: {
      title: "정말 탈퇴하시겠어요?",
      body: "탈퇴 시 계정과 저장된 모든 코스가\n삭제되며 복구할 수 없어요.",
      cancel: "취소",
      confirm: "탈퇴하기",
      pending: "탈퇴 중…",
      error: "회원탈퇴에 실패했어요. 잠시 후 다시 시도해주세요.",
    },
    done: {
      title: "탈퇴가 완료됐어요",
      body: "그동안 Dayro를 이용해주셔서\n감사했어요.",
      confirm: "확인",
    },
  },
} as const;
