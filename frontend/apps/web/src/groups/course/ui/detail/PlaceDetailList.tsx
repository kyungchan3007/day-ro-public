import type { PlaceDetailRow } from "@/entities/course";
import { cn, StarIcon } from "@dayro/ui";
import styles from "./css/PlaceDetailList.module.css";

export type PlaceDetailListProps =
  | {
      rows: PlaceDetailRow[];
      /** 줄마다 위 구분선 + 라벨 열 고정(장소 정보 시트 · 미리보기, course-result). */
      variant: "divided";
      /** 마우스 미리보기처럼 글자 · 라벨 열 · 줄 간격을 줄인다. */
      compact?: boolean;
    }
  | {
      rows: PlaceDetailRow[];
      /** 라벨 · 값을 한 줄로 붙인 작은 목록(확정 코스 장소 펼침, course-map). */
      variant: "inline";
    };

/**
 * 장소 상세 줄(영업시간 · 주소 등) 목록 — `buildPlaceDetails` 결과를 dl 로 그린다.
 * 결과 화면 정보 시트와 확정 코스 장소 펼침이 같은 마크업을 따로 쓰던 것을 묶었다(역할분담 6단계). 모양은 각 변형이 그대로 유지한다.
 */
export function PlaceDetailList(props: PlaceDetailListProps) {
  const { rows } = props;
  const divided = props.variant === "divided";
  const compact = props.variant === "divided" && props.compact === true;
  return (
    <dl className={divided ? cn(styles.dividedList, compact && styles.compact) : styles.inlineList}>
      {rows.map((row) => (
        <div key={row.label} className={divided ? styles.dividedRow : styles.inlineRow}>
          <dt>{row.label}</dt>
          <dd className={cn(row.empty && (divided ? styles.dividedEmpty : styles.inlineEmpty), row.rating && !divided && styles.inlineRating)}>
            {row.rating && !divided ? (
              <span aria-hidden="true" className={styles.star}>
                <StarIcon size={13} />
              </span>
            ) : null}
            {row.value}
          </dd>
        </div>
      ))}
    </dl>
  );
}
