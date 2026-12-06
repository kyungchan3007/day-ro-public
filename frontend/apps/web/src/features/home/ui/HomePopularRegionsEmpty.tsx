"use client";

import { clearCourseRegionPreset } from "@/entities/course";
import { homeStatic } from "@/shared/static/home";

import { useEntryPresetReset } from "../hooks/useEntryPresetLink";

import styles from "./css/HomeCards.module.css";

/**
 * 많이 찾는 동네 빈 상태 (집계 전 · 조회 실패). 칩이 없어도 홈이 보이면 맡겨 둔 동네 값을 버린다.
 */
export function HomePopularRegionsEmpty() {
  useEntryPresetReset(clearCourseRegionPreset);
  return <p className={styles.popularEmpty}>{homeStatic.popularRegions.empty}</p>;
}
