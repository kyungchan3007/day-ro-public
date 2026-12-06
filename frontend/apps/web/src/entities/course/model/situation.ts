/**
 * 상황입력 응답 도메인 타입 (entities/course, 역할분담 5단계).
 * 상황입력 · 코스 결과 · 코스 지도 · 저장이 함께 쓰는 값이라 features/situation 에서 옮겼다.
 * 상황입력 화면 전용 타입(지역 검색 · 드롭다운 등)은 features/situation/model/types 에 남긴다.
 */
export type Meridiem = "오전" | "오후";

/** 12시간제 시각. hour 1~12, minute 0~55(5단위). */
export interface Time {
  meridiem: Meridiem;
  hour: number;
  minute: number;
}

export interface TimeRange {
  start: Time;
  end: Time;
}

export interface SituationRegionValue {
  districtId: string;
  label: string;
  dong?: string;
  categoryId?: string;
  categoryLabel?: string;
}

/** 이동수단 선택지(자차·택시 / 도보 / 지하철 / 버스). */
export type TransportChoice = "car" | "walk" | "subway" | "bus";

/** 목적 선택지(데이트 / 소개팅 / 친구와 놀기 / 기념일·특별한 날). */
export type PurposeChoice = "date" | "blind" | "friends" | "anniversary";

/** 이동수단 스텝 선택값. */
export interface TransportSelection {
  /** 현재 위치 → 목적지 이동수단. */
  go?: TransportChoice;
  /** 목적지 도착 후 이동수단. */
  local?: TransportChoice;
}

/**
 * 상황입력 플로우가 스텝을 거치며 누적하는 응답.
 * 스텝이 늘어나면 이 타입에 필드를 추가한다.
 */
export interface SituationAnswers {
  time?: TimeRange;
  /** 장소 수 2~5 (시간 스텝, issue #247). 코스 생성 요청 `placeCount` 로 보낸다(issue #271). */
  placeCount?: number;
  region?: SituationRegionValue;
  transport?: TransportSelection;
  purpose?: PurposeChoice;
}
