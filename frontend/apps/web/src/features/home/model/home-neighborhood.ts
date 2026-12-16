import type { RegionItem, RegionResponseItem } from "@/shared/api/openapi/dayro.openapi";

import { NEIGHBORHOOD_PHOTOS } from "./neighborhood-photos.generated";

/** 커버플로우 한 장에 그리는 사진 주소 (클라이언트로 넘기는 직렬화 값만). */
export interface HomeNeighborhoodPhoto {
  /** 모바일 3:2 srcset ("주소 400w, 주소 800w"). */
  mobileSrcSet: string;
  /** 기본 src (모바일 800w). */
  src: string;
  /** 데스크톱 5:2 srcset. */
  desktopSrcSet: string;
  /** 흐린 미리보기 data URL. */
  placeholderMobile: string;
  placeholderDesktop: string;
}

/** 홈 커버플로우 한 장 (D-72). */
export interface HomeNeighborhood {
  /** 동네 이름(백엔드 displayName). 지역 단계 기본값으로도 쓴다. */
  name: string;
  /** 행정동. */
  dong: string;
  /** 구(지역 목록 category). 지역 목록을 못 받으면 빈 값. */
  gu: string;
  /** 사진이 없는 동네(나중에 늘어난 동네)는 null → 단색 카드. */
  photo: HomeNeighborhoodPhoto | null;
}

/** 커버플로우가 그리는 장 수. 5장이 아니면 세로 목록으로 보인다(D-72). */
export const HOME_NEIGHBORHOOD_COUNT = 5;

function toPhoto(name: string): HomeNeighborhoodPhoto | null {
  const photo = NEIGHBORHOOD_PHOTOS[name];
  if (!photo) return null;
  return {
    mobileSrcSet: `${photo.m400.src} 400w, ${photo.m800.src} 800w`,
    src: photo.m800.src,
    desktopSrcSet: `${photo.d600.src} 600w, ${photo.d1200.src} 1200w`,
    placeholderMobile: photo.lqM,
    placeholderDesktop: photo.lqD,
  };
}

/**
 * 인기 동네 + 지역 목록 → 커버플로우 장 목록 (D-35 · D-72).
 * - 인기 동네를 앞에서부터, 같은 이름은 한 번만, 최대 5곳
 * - 백엔드는 저장 코스가 있는 동네만 주므로(1~4곳일 수 있음) 모자라면 지역 목록에서 무작위로 채워 늘 5곳
 * - 구는 그 동네가 들어 있는 지역 묶음 이름
 * @param popular 인기 동네(저장 코스 수 상위, 하나도 없으면 백엔드가 무작위 5).
 * @param groups 지역 목록(category = 구). 못 받았으면 빈 배열 → 채우지 못한다.
 * @param random 0 이상 1 미만 난수(테스트에서 고정).
 */
export function buildHomeNeighborhoods(
  popular: readonly RegionItem[],
  groups: readonly RegionResponseItem[],
  random: () => number = Math.random,
): HomeNeighborhood[] {
  const guByName = new Map<string, string>();
  const candidates: RegionItem[] = [];
  for (const group of groups) {
    for (const region of group.regions) {
      if (guByName.has(region.name)) continue;
      guByName.set(region.name, group.category);
      candidates.push(region);
    }
  }

  const seen = new Set<string>();
  const picked: RegionItem[] = [];
  const add = (region: RegionItem) => {
    if (seen.has(region.name) || picked.length === HOME_NEIGHBORHOOD_COUNT) return;
    seen.add(region.name);
    picked.push(region);
  };
  popular.forEach(add);

  // 모자란 자리: 아직 안 고른 동네를 무작위로 하나씩(부분 셔플)
  const rest = candidates.filter((region) => !seen.has(region.name));
  while (picked.length < HOME_NEIGHBORHOOD_COUNT && rest.length > 0) {
    const index = Math.floor(random() * rest.length);
    add(rest[index]);
    rest.splice(index, 1);
  }

  return picked.map(({ name, dong }) => ({ name, dong, gu: guByName.get(name) ?? "", photo: toPhoto(name) }));
}
