/** 시간 범위 필드 중 편집 대상. */
export type TimeField = "start" | "end";

/** 세부 지역(선택 단위). */
export interface RegionArea {
  id: string;
  label: string;
  dong: string;
  districtIds: readonly string[];
}

/** 지역 그룹(아코디언 단위). */
export interface RegionGroup {
  id: string;
  label: string;
  areas: readonly RegionArea[];
}

/** 검색 UI가 사용할 지역 검색 결과 단위. */
export interface RegionSearchMatch {
  groupId: string;
  groupLabel: string;
  area: RegionArea;
}

/** 구 선택 드롭다운에 노출하는 view-model. */
export interface RegionGroupOption {
  value: string;
  label: string;
}

/** 검색 결과/구 스코프 목록에 공통으로 쓰는 view-model. */
export interface RegionResultRow {
  id: string;
  label: string;
  regionLabel?: string;
}

/** 인기 검색어 칩에 쓰는 지역 키워드 view-model. */
export interface PopularRegionKeyword {
  id: string;
  label: string;
  dong?: string;
  districtIds: readonly string[];
  regionLabel?: string;
}
