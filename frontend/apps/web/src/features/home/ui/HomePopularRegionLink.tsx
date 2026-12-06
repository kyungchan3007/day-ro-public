"use client";

import Link from "next/link";

import { clearCourseRegionPreset, writeCourseRegionPreset } from "@/entities/course";
import { homeStatic } from "@/shared/static/home";

import { useEntryPresetLink } from "../hooks/useEntryPresetLink";

import styles from "./css/HomeCards.module.css";

export interface HomePopularRegionLinkProps {
  /** 인기 동네 이름(인기 키워드 이름 그대로). 상황 입력 지역 단계에 미리 선택된다. */
  region: string;
  /** 많이 찾는 순위(1부터). */
  rank: number;
  href: string;
}

/** 많이 찾는 동네 카드 — 순위 + 이름 (features/home, 2026-12-05 시안 B). 스크립트 없이도 코스 만들기로 이동하고, 누른 동네를 지역 단계 기본값으로 넘긴다. */
export function HomePopularRegionLink({ region, rank, href }: HomePopularRegionLinkProps) {
  const handleClick = useEntryPresetLink(() => writeCourseRegionPreset(region), clearCourseRegionPreset);

  return (
    <Link href={href} onClick={handleClick} className={styles.chip}>
      <span className={styles.chipRank}>
        {rank}
        {homeStatic.popularRegions.rankSuffix}
      </span>
      <span className={styles.chipName}>{region}</span>
    </Link>
  );
}
