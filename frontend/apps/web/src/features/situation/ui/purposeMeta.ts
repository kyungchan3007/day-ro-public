import type { ComponentType } from "react";

import { CoffeeIcon, GiftIcon, HeartIcon, SmileIcon, type IconProps } from "@dayro/ui";

import type { PurposeChoice } from "@/entities/course";

export interface PurposeMeta {
  label: string;
  Icon: ComponentType<IconProps>;
}

/** 목적 카드 · 요약 칩 · 고른 조건 상자가 공유하는 메타(라벨 · 선 아이콘). 3D 아이콘은 entities/course PURPOSE_ICON. */
export const PURPOSE_META: Record<PurposeChoice, PurposeMeta> = {
  date: {
    label: "데이트",
    Icon: HeartIcon,
  },
  blind: {
    label: "소개팅",
    Icon: CoffeeIcon,
  },
  friends: {
    label: "친구와 놀기",
    Icon: SmileIcon,
  },
  anniversary: {
    label: "기념일·특별한 날",
    Icon: GiftIcon,
  },
};
