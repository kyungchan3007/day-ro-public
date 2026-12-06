import { STORAGE_KEYS } from "@/shared/config/storage-keys";

import { createEntryPreset } from "./entry-preset";

/**
 * 홈 많이 찾는 동네 → 상황 입력 전달값. 동네 이름(인기 키워드 이름)만 맡기고,
 * 실제 지역 값(구 · 동 ID)은 받는 쪽(situation)이 지역 목록에서 찾는다. 보관 규칙은 `entry-preset`.
 */
const regionPreset = createEntryPreset(STORAGE_KEYS.courseRegionPreset, "region");

/** 동네 이름을 맡긴다(브라우저 전용). */
export function writeCourseRegionPreset(regionName: string, now = Date.now()): void {
  regionPreset.write(regionName, now);
}

/** 맡긴 동네를 버린다. 홈으로 돌아왔다면 바로가기를 취소한 것으로 본다. */
export function clearCourseRegionPreset(): void {
  regionPreset.clear();
}

/** 맡긴 동네 이름을 꺼내고 지운다. 없거나 만료 · 손상이면 null. */
export function takeCourseRegionPreset(now = Date.now()): string | null {
  return regionPreset.take(now);
}
