import type { Icon3dName } from "@/shared/ui/icon3d";

import type { PurposeChoice } from "./situation";

/**
 * 목적 → 3D 아이콘 짝 (2026-12 디자인 개편 D-12).
 * 홈 목적 카드 · 상황입력 3단계가 같은 짝을 쓴다 — 이 표 하나가 owner.
 */
export const PURPOSE_ICON: Readonly<Record<PurposeChoice, Icon3dName>> = {
  date: "heart",
  blind: "cup",
  friends: "chat",
  anniversary: "gift",
};
