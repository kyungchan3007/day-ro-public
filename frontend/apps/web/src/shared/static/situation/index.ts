/**
 * situation(상황 입력 · 코스 생성) 도메인 정적 문구.
 */
export const situationStatic = {
  /** 시간 스텝 데이트 시간 범위 안내 (issue #229). */
  time: {
    durationMeta: {
      belowMin: (minLabel: string) => `데이트 시간은 최소 ${minLabel} 이상으로 선택해 주세요.`,
      exceedsMax: (maxLabel: string) => `데이트 시간은 최대 ${maxLabel} 이내로 선택해 주세요.`,
      /** 함께하는 시간 한 줄 상자 오른쪽(시안 08, 2026-12-12 사용자 확정). 범위 밖 안내는 belowMin · exceedsMax 를 상자 아래에. */
      range: (minLabel: string, maxLabel: string) => `${minLabel} ~ ${maxLabel} 사이로 골라요`,
    },
    /** 함께하는 시간 한 줄 상자 왼쪽 "6시간 동안 함께해요". */
    togetherSuffix: "동안 함께해요",
    overnightSuffix: " · 다음날까지",
    /** 시작 · 종료 칸 이름(시안 08, △ · ◎ 기호는 뺌 — 2026-12-12 사용자). */
    fieldLabel: { start: "시작", end: "종료" },
  },
  /** 시간 스텝 장소 수 스테퍼 (QA #9 · issue #247, 시안 `dayro_prototype (13)`). */
  placeCount: {
    title: "몇 군데를 돌아볼까요?",
    description: "여유롭게, 혹은 알차게 정해보세요",
    unit: "곳",
    /** 값 앞에 붙여 읽는 말(화면에는 안 보임) → "장소 3곳". */
    valuePrefix: "장소",
    decreaseLabel: "줄이기",
    increaseLabel: "늘리기",
  },
  /** 목적 스텝 고른 조건 상자(시안 10, D-49). */
  conditions: {
    title: "이 조건으로 코스를 만들어요",
    ariaLabel: "고른 조건",
    labels: { time: "시간", region: "지역", placeCount: "장소 수", purpose: "목적" },
  },
  /** 지역 스텝 구 드롭다운 · 동네 검색형 드롭다운 문구 (QA #2 · issue #208, issue #229). */
  region: {
    /** 구 드롭다운 첫 옵션(전역 검색 모드). */
    noGroupLabel: "선택 안 함",
    search: {
      placeholder: "동네 이름으로 찾기",
      ariaLabel: "동네 검색",
      collapseLabel: "동네 목록 접기",
      expandLabel: "동네 목록 펼치기",
      panelLabel: "동네 목록",
      popularLabel: "인기 동네",
      listLabel: "동네 선택",
      /** 구를 고르지 않았고 검색어도 없음. 줄마다 <br /> 로 나눈다. */
      hintLines: ["구를 먼저 고르면 그 구의 동네 전체가 여기 보여요.", "바로 검색해도 돼요."],
      /** 검색했지만 결과 없음. 줄마다 <br /> 로 나눈다. */
      emptyLines: ["찾는 동네가 없어요.", "구를 다시 선택하거나 동네를 다시 입력해주세요."],
    },
    /** 드롭다운 목록 상단 캡션. */
    caption: {
      list: (groupLabel: string, count: number) => `${groupLabel} 동네 ${count}곳`,
      search: (count: number) => `검색 결과 ${count}곳`,
    },
  },
  /** 코스 생성 로딩 화면 상태 문구 (QA #22, issue #203). */
  loading: {
    pending: {
      title: "Dayro에서 데이트 코스를 만들고 있어요",
      description: "잠시만 기다려주세요!",
      /** 생성 중 문구의 목적 표현(issue #341). */
      purposeNouns: { date: "데이트", blind: "소개팅", friends: "친구와 놀기", anniversary: "기념일" },
    },
    ready: {
      title: "코스가 완성됐어요!",
      description: "아래 버튼을 눌러 코스를 확인해 보세요",
    },
    /** 결과 화면 이동 CTA (issue #229). */
    viewCourseLabel: "코스 보러 가기",
    /** 생성 중 로딩 버튼 문구(사용자 승인 시안 2026-12-16). 회색 비활성 대신 "만드는 중" 스피너. */
    makingLabel: "코스 만드는 중",
    /** 생성 중 나가기(issue #341). 최초 생성은 목적 단계, 다른 코스 보기는 보던 결과로 간다. */
    exitToPurposeLabel: "조건 다시 고르기",
    exitToResultLabel: "보던 코스로 돌아가기",
    /** 바로 다시 시도할 수 있는 실패의 목적 단계 버튼 문구(issue #341). */
    retryLabel: "다시 시도",
    /** 오늘 코스 만들기가 끝났을 때 만드는 중 화면 위 시트(시안 29-02, 문구 사용자 확정 2026-12-13). */
    limitSheet: {
      title: "오늘 코스 만들기는 끝났어요",
      /** "선택하신 코스에서 AI가 {n}회 더 찾아줄 수 있어요" — n 만 강조한다. */
      bodyPrefix: "선택하신 코스에서 AI가 ",
      bodySuffix: "회 더 찾아줄 수 있어요",
      continueLabel: "다른 코스도 볼래",
      stopLabel: "그만 볼래",
    },
  },
  /** 상황 단계 하단 버튼 위 "오늘 코스 만들기 남은 n회"(시안 29-01). n 만 강조한다. */
  generateQuota: {
    prefix: "오늘 코스 만들기 남은 ",
    suffix: "회",
  },
} as const;
