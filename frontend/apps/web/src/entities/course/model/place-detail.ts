import { courseMapStatic } from "@/shared/static/course-map";
import type { CoursePlaceItem } from "./course-preview";

export interface PlaceDetailRow {
  label: string;
  value: string;
  /** 값이 없어 대체 문구를 보여주는 줄(흐리게 표시). */
  empty?: boolean;
  /** 평점 줄 — 값 앞에 채운 별을 그린다(시안 14 펼친 상세). */
  rating?: boolean;
}

/**
 * 장소 상세 줄 (QA #8, issue #219). 코스 확정 화면 드롭다운과 선택 화면 정보 시트(issue #365)가 함께 쓴다.
 * 순서: 영업시간 → 주소 → 평점. 영업시간은 Google 데이터가 없으면(null) 숨기지 않고 "영업시간 정보 없음".
 * "24시간 영업" 등 백엔드 문자열은 그대로 보여준다.
 */
export function buildPlaceDetails(
  place: Pick<CoursePlaceItem, "businessHours" | "address" | "rating">,
): PlaceDetailRow[] {
  const copy = courseMapStatic.placeDetail;
  const hours = place.businessHours?.trim();
  const rows: PlaceDetailRow[] = [
    hours
      ? { label: copy.hoursLabel, value: hours }
      : { label: copy.hoursLabel, value: copy.hoursEmpty, empty: true },
  ];
  if (place.address) {
    rows.push({ label: copy.addressLabel, value: place.address });
  }
  if (place.rating != null) {
    rows.push({ label: copy.ratingLabel, value: place.rating.toFixed(1), rating: true });
  }
  return rows;
}
