"use client";

import { clearCoursePurposePreset, clearCourseRegionPreset } from "@/entities/course";

import { useEntryPresetReset } from "../hooks/useEntryPresetLink";

/**
 * 홈이 보이면(뒤로가기 복원 포함) 맡겨 둔 동네 · 목적 바로가기를 버린다(issue #332).
 * 인기 동네를 못 받아 동네 버튼이 없을 때도 지워지도록 홈에 하나 둔다.
 */
export function HomeEntryPresetReset() {
  useEntryPresetReset(clearCourseRegionPreset);
  useEntryPresetReset(clearCoursePurposePreset);
  return null;
}
