"use client";

import { cn, InfoIcon, StarIcon } from "@dayro/ui";
import { Icon3dTile, type Icon3dName } from "@/shared/ui/icon3d";
import { motionClass } from "@/shared/ui/motion";

import { useOrderStamp } from "../../hooks/useOrderMotion";
import styles from "./css/SelectablePlaceCard.module.css";

export interface SelectablePlaceCardProps {
  /** 장소명(카드 제목). */
  name: string;
  /** 종류(예: 카페, 산책). */
  category?: string;
  /** 지역(동네 · 구). */
  region?: string;
  /** 종류 3D 아이콘(D-11). */
  icon: Icon3dName;
  /** 고른 순번(1부터). 고른 카드만. */
  order?: number;
  /** 평점(0~5). 없으면 표시하지 않는다. */
  rating?: number | null;
  /** 고른 카드. aria-pressed 로 전한다. */
  selected?: boolean;
  /** 최대로 골라 더 고를 수 없는 카드. 고른 카드는 막지 않는다(해제 가능). */
  disabled?: boolean;
  /** 카드 탭(고르기 · 해제는 상위가 정한다). */
  onToggle?: () => void;
  /** 있으면 오른쪽 아래 정보 버튼(ⓘ, issue #365). 카드 고르기와 따로 동작한다. */
  onInfo?: () => void;
  /** 정보 버튼 이름(읽기 프로그램). */
  infoLabel?: string;
  className?: string;
}

/**
 * 순서 고르기 장소 카드 (D-54, 시안 13 `.rc`): 위에 종류 3D 타일, 아래 이름 · "종류 · 동네", 왼쪽 아래 평점, 오른쪽 아래 ⓘ.
 * 오른쪽 위 선택 원 — 고르면 보라 테두리 + 보라 순번. 고른 카드는 보라 테두리 + 옅은 보라 띠, 이름 보라.
 * 모션(규칙 D · E · C): 눌림 0.97 · 순번 도장(0 → 1.18 → 1, 240ms 튕김) · 순번 바뀌면 굴림 · 해제하면 순번 작아지며 사라짐 · 아이콘 한 번 뜀.
 */
export function SelectablePlaceCard({
  name,
  category,
  region,
  icon,
  order,
  rating,
  selected = false,
  disabled = false,
  onToggle,
  onInfo,
  infoLabel,
  className,
}: SelectablePlaceCardProps) {
  const meta = [category, region].filter(Boolean).join(" · ");
  const stamp = useOrderStamp(selected ? order : undefined);
  const statusText = selected ? `선택됨, ${order}번째 방문` : disabled ? "선택할 수 없음" : "선택 안 됨";

  return (
    <div className={cn(styles.cell, className)}>
      <button
        type="button"
        onClick={onToggle}
        aria-pressed={selected}
        disabled={disabled}
        className={cn(styles.card, motionClass.pressable, "focus-ring")}
      >
        <span aria-hidden="true" className={styles.mark} data-selected={selected}>
          {stamp.shown !== undefined ? (
            <span key={stamp.key} className={styles.number} data-phase={stamp.phase}>
              {stamp.shown}
            </span>
          ) : null}
        </span>
        <Icon3dTile name={icon} className={styles.tile} iconClassName={motionClass.hop} />
        <span className={styles.name}>{name}</span>
        {meta ? <span className={styles.meta}>{meta}</span> : null}
        {rating != null ? (
          <span className={styles.rating}>
            <span aria-hidden="true" className={styles.star}>
              <StarIcon size={12} />
            </span>
            <span className="sr-only">평점 </span>
            {rating.toFixed(1)}
            <span className="sr-only">점</span>
          </span>
        ) : null}
        <span className="sr-only">{statusText}</span>
      </button>
      {onInfo ? (
        // button 안에 button 을 둘 수 없어 카드 형제로 겹쳐 놓는다. 그림 18px · 누르는 칸 44px. 카드가 막혀도 정보는 본다.
        <button
          type="button"
          onClick={onInfo}
          aria-label={infoLabel ?? `${name} 정보 보기`}
          aria-haspopup="dialog"
          className={cn(styles.info, "focus-ring")}
        >
          <InfoIcon size={18} />
        </button>
      ) : null}
    </div>
  );
}
