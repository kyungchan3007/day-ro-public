import type { CSSProperties } from "react";

import { cn } from "@dayro/ui";

import { mapPinClass } from "./map-pin";

export interface MapPinProps {
  /** 번호(방문 순서). 1 이면 첫 장소 모양(흰 바탕 · 보라 글자). */
  order: number;
  /** 그려질 때 꽂힘 모션(떨어짐 → 번호 도장). */
  drop?: boolean;
  /** 꽂힘 시작 지연(ms). `drop` 일 때만. */
  dropDelayMs?: number;
  /** 기준점(장소 점) 위치 — 감싼 칸 기준 `left` · `top`. */
  style?: CSSProperties;
  className?: string;
}

/**
 * 지도 장소 핀 (D-76): 보라 번호 동그라미 + 흰 테두리 · 그림자. 첫 장소만 흰 바탕(목록 번호 원과 같은 모양).
 * 2026-12-12 사용자: 빨간 3D 핀이 평면 지도와 겉돌아 번호 동그라미로 바꿈. 장식 — 장소 순서는 화면의 목록 · 문구가 전한다.
 */
export function MapPin({ order, drop = false, dropDelayMs, style, className }: MapPinProps) {
  const pinStyle = drop ? ({ ...style, "--pin-delay": `${dropDelayMs ?? 0}ms` } as CSSProperties) : style;
  return (
    <span aria-hidden="true" className={cn(mapPinClass.pin, drop && mapPinClass.drop, className)} style={pinStyle}>
      <span className={mapPinClass.dot} data-first={order === 1}>
        <span className={mapPinClass.number}>{order}</span>
      </span>
    </span>
  );
}
