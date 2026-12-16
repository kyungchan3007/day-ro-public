"use client";

import Link from "next/link";

import { clearCoursePurposePreset, PURPOSE_ICON, writeCoursePurposePreset, type PurposeChoice } from "@/entities/course";
import { cn } from "@dayro/ui";
import { Icon3dTile } from "@/shared/ui/icon3d";
import { motionClass } from "@/shared/ui/motion";

import { useEntryPresetLink } from "../hooks/useEntryPresetLink";
import { usePressHop } from "../hooks/usePressHop";

import styles from "./css/HomePurposes.module.css";

export interface HomePurposeLinkProps {
  /** 상황 입력에 미리 선택할 목적. 사용자는 목적 단계에서 바꿀 수 있다. */
  purpose: PurposeChoice;
  label: string;
  subtitle: string;
  href: string;
  className?: string;
}

/**
 * 목적 카드 (D-40 · D-41 · D-43). 옅은 회색 칸 안 3D 아이콘 + 이름 + 짧은 줄.
 * 누르면 0.97 눌림 + 아이콘 한 번 뜀(모션 규칙 D) → 그 목적으로 코스 만들기.
 */
export function HomePurposeLink({ purpose, label, subtitle, href, className }: HomePurposeLinkProps) {
  const handleClick = useEntryPresetLink(() => writeCoursePurposePreset(purpose), clearCoursePurposePreset);
  const hop = usePressHop();

  return (
    <Link href={href} onClick={handleClick} {...hop} className={cn(styles.purpose, motionClass.pressable, className)}>
      <Icon3dTile name={PURPOSE_ICON[purpose]} className={styles.purposeIcon} iconClassName={motionClass.hop} />
      <span className={styles.purposeTitle}>{label}</span>
      <span className={styles.purposeSubtitle}>{subtitle}</span>
    </Link>
  );
}
