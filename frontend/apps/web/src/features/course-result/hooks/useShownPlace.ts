"use client";

import { useState } from "react";

import type { PlaceCandidate } from "@/shared/api/openapi/dayro.openapi";

/**
 * 장소 정보 시트에 그릴 장소. 닫히는 동안(시트가 내려가는 전환) 비지 않게 마지막으로 연 장소를 붙잡아 둔다(렌더 중 파생).
 * @param place 열려 있는 장소. null 이면 닫힘.
 */
export function useShownPlace(place: PlaceCandidate | null) {
  const [shown, setShown] = useState(place);
  if (place && place !== shown) setShown(place);
  return place ?? shown;
}
