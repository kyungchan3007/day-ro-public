import { STORAGE_KEYS } from "@/shared/config/storage-keys";

import { createEntryPreset } from "./entry-preset";

/** 홈 목적 바로가기 → 상황 입력 전달값 (issue #332). 보관 규칙은 `entry-preset`. */
const purposePreset = createEntryPreset(STORAGE_KEYS.coursePurposePreset, "purpose");

/** 목적을 맡긴다(브라우저 전용). 저장소가 막혀 있으면 미리 선택 없이 진행한다. */
export function writeCoursePurposePreset(purpose: string, now = Date.now()): void {
  purposePreset.write(purpose, now);
}

/** 맡긴 목적을 버린다. 홈으로 돌아왔다면 바로가기를 취소한 것으로 본다. */
export function clearCoursePurposePreset(): void {
  purposePreset.clear();
}

/** 맡긴 목적을 꺼내고 지운다. 없거나 만료 · 손상이면 null. */
export function takeCoursePurposePreset(now = Date.now()): string | null {
  return purposePreset.take(now);
}
