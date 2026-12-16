import { cn } from "@dayro/ui";

import { Icon3d, type Icon3dName } from "./Icon3d";
import styles from "./css/Icon3dTile.module.css";

export interface Icon3dTileProps {
  name: Icon3dName;
  /** 칸 크기 · 모양 등 배치만. */
  className?: string;
  /** 아이콘에 붙일 class(예: 고르면 한 번 뜀 `motionClass.hop`). */
  iconClassName?: string;
  /** 아이콘 크기(px). 기본 26(홈 목적 카드), 3단계 목적 카드는 28(시안 10). */
  iconSize?: number;
}

/**
 * 옅은 회색 칸 안 3D 아이콘 (홈 목적 카드 · 상황입력 3단계 목적 카드). 장식이라 읽히지 않는다.
 */
export function Icon3dTile({ name, className, iconClassName, iconSize = 26 }: Icon3dTileProps) {
  return (
    <span aria-hidden="true" className={cn(styles.tile, className)}>
      <Icon3d name={name} size={iconSize} className={iconClassName} />
    </span>
  );
}
