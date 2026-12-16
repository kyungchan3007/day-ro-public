"use client";

import Link from "next/link";

import { cn } from "@dayro/ui";
import { motionClass } from "@/shared/ui/motion";

import { clearCourseRegionPreset, writeCourseRegionPreset } from "@/entities/course";
import { homeStatic } from "@/shared/static/home";

import { useEntryPresetLink } from "../hooks/useEntryPresetLink";

import styles from "./css/HomeNeighborhoods.module.css";

export interface HomeNeighborhoodLinkProps {
  /** 동네 이름. 상황 입력 지역 단계에 미리 선택된다. */
  region: string;
}

/** "이 동네로 코스 ›" (D-72). 스크립트 없이도 코스 만들기로 이동하고, 누른 동네를 지역 단계 기본값으로 넘긴다. */
export function HomeNeighborhoodLink({ region }: HomeNeighborhoodLinkProps) {
  const handleClick = useEntryPresetLink(() => writeCourseRegionPreset(region), clearCourseRegionPreset);
  const { cta, href } = homeStatic.neighborhoods;

  return (
    <Link href={href} onClick={handleClick} className={cn(styles.go, motionClass.pressable)} aria-label={`${region} ${cta}`}>
      {cta}
      <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M9 6l6 6-6 6" />
      </svg>
    </Link>
  );
}
