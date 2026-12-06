"use client";

import { useEffect } from "react";

import {
  takeCoursePurposePreset,
  takeCourseRegionPreset,
  type PurposeChoice,
  type SituationRegionValue,
} from "@/entities/course";

import { PURPOSE_CHOICES } from "../model/constants";
import { resolveRegionPreset } from "../model/region/region-search";
import type { PopularRegionKeyword, RegionGroup } from "../model/types";

/** 전달값이 실제 목적 선택지일 때만 쓴다. */
export function parseCoursePurposePreset(value: string | null): PurposeChoice | null {
  return PURPOSE_CHOICES.find((choice) => choice === value) ?? null;
}

export interface CourseEntryPreset {
  purpose?: PurposeChoice;
  region?: SituationRegionValue;
}

/**
 * 첫 진입(시간 단계 · rev 없음)에서 홈 바로가기가 맡긴 목적 · 동네를 꺼내 한 번에 알려 준다 (issue #332).
 * 호출부가 스냅샷으로 기록하므로 새로고침 · 뒤로가기에도 유지되고, 값은 한 번만 쓰인다.
 * 동네는 지역 목록에서 찾은 경우에만 채운다(못 찾으면 지역 단계에서 사용자가 고른다).
 * @param active 첫 진입일 때만 true.
 * @param regions 지역 목록 · 인기 동네(동네 이름 → 지역 값).
 * @param onPreset 값을 스냅샷에 기록하는 콜백. 채울 값이 하나도 없으면 부르지 않는다.
 */
export function useCourseEntryPreset(
  active: boolean,
  regions: { groups: readonly RegionGroup[]; popularKeywords: readonly PopularRegionKeyword[] },
  onPreset: (preset: CourseEntryPreset) => void,
): void {
  useEffect(() => {
    if (!active) return;
    // 둘 다 꺼내 지운다(한쪽만 남아 다음 진입에 적용되지 않게).
    const purpose = parseCoursePurposePreset(takeCoursePurposePreset()) ?? undefined;
    const regionName = takeCourseRegionPreset();
    // 지역 목록을 못 받았으면(groups 비어 있음) 찾지 못해 버린다 — 지역 단계에서 사용자가 직접 고른다.
    const region = regionName ? resolveRegionPreset(regions.groups, regions.popularKeywords, regionName) : undefined;
    if (purpose || region) onPreset({ purpose, region });
    // 진입 때 한 번만 확인한다. 콜백 · 목록은 렌더마다 바뀌어도 다시 실행할 이유가 없다.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active]);
}
