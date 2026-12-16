import "server-only";

import { getSituationPopularKeywords, getSituationRegions } from "@/shared/api/course/server-situation";

import { buildHomeNeighborhoods, type HomeNeighborhood } from "../model/home-neighborhood";

/**
 * 홈 커버플로우에 보여 줄 인기 동네 (D-35 · D-72).
 * - 인기 동네가 5곳보다 적으면 지역 목록에서 무작위로 채운다(백엔드는 저장 코스가 있는 동네만 준다)
 * - 인기 동네만 실패하면 지역 목록에서 5곳, 둘 다 실패하면 빈 목록 → 동네 칸 없이 목적 칸부터
 * - 구는 지역 목록(category)에서 찾는다. 지역 목록만 실패하면 구 없이 행정동만 보인다
 * 두 조회 모두 기준 데이터라 `force-cache`(서버 계약 계층 기본값).
 */
export async function getHomeNeighborhoods(): Promise<HomeNeighborhood[]> {
  const [popular, regions] = await Promise.allSettled([getSituationPopularKeywords(), getSituationRegions()]);
  return buildHomeNeighborhoods(
    popular.status === "fulfilled" ? popular.value.data : [],
    regions.status === "fulfilled" ? regions.value.data : [],
  );
}
