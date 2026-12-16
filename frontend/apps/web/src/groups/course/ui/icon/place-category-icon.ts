import type { Icon3dName } from "@/shared/ui/icon3d";

/**
 * 장소 종류(백엔드 PlaceCategory.label) → 3D 아이콘 짝 (D-11, 시안 15 "장소 종류 → 3D 아이콘 짝").
 * 코스 결과 카드 · 순서 줄 · 저장 시트 코스 줄 · 찜한 코스가 같은 짝을 쓴다. 모르는 값은 지도 핀.
 */
const PLACE_CATEGORY_ICON: Record<string, Icon3dName> = {
  식사: "fork-knife",
  카페: "cup",
  산책: "sun",
  "야경/바": "moon",
  쇼핑: "bag",
  전시: "palette",
  액티비티: "fire",
};

export function placeCategoryIcon(category: string | null | undefined): Icon3dName {
  const key = category?.trim();
  return (key && Object.hasOwn(PLACE_CATEGORY_ICON, key) ? PLACE_CATEGORY_ICON[key] : undefined) ?? "map-pin";
}
