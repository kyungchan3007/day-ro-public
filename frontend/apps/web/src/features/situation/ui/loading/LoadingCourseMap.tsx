import Image from "next/image";

import { cn } from "@dayro/ui";

import { MapPin } from "@/groups/course";
import { Illustration } from "@/shared/ui";

import {
  LOADING_MAP_SIZE,
  LOADING_PIN_LINES,
  LOADING_PIN_POSITIONS,
} from "../../model/generation/loading-pins";
import styles from "./css/LoadingCourseMap.module.css";

export interface LoadingCourseMapProps {
  /** 꽂힌 핀 수(`useLoadingPins`). */
  landed: number;
  /** 그어진 선 수(`useLoadingPins`). */
  drawn: number;
  className?: string;
}

/**
 * 만드는 중 지도 카드 (개편 D-50 · D-76 · D-77 시안 12 · 28).
 * 테두리 지도 칸(입체감 평면 지도 `public/map-pin/loading-map.svg`) + 왼쪽 위로 걸친 체크리스트 그림.
 * 번호 동그라미 핀 3개가 차례로 꽂히고 핀 사이 선이 그어진다(2026-12-12 사용자 B안).
 * 새로 그려지는 핀 · 선만 움직인다(이미 있는 것은 그대로). 장식이라 읽히지 않고, 진행은 아래 문구가 전한다.
 */
export function LoadingCourseMap({ landed, drawn, className }: LoadingCourseMapProps) {
  return (
    <div aria-hidden="true" className={cn(styles.card, className)}>
      <Illustration name="place-checklist" width={84} priority className={styles.illustration} />
      <div className={styles.map}>
        <Image
          src="/map-pin/loading-map.svg"
          alt=""
          width={LOADING_MAP_SIZE.width}
          height={LOADING_MAP_SIZE.height}
          unoptimized
          priority
          className={styles.background}
        />
        <svg
          viewBox={`0 0 ${LOADING_MAP_SIZE.width} ${LOADING_MAP_SIZE.height}`}
          className={styles.lines}
          focusable="false"
        >
          {LOADING_PIN_LINES.slice(0, drawn).map(({ x, y, length, angle }) => (
            <g key={`${x}-${y}`} transform={`translate(${x} ${y}) rotate(${angle})`}>
              <line x1={0} y1={0} x2={length} y2={0} className={styles.line} />
            </g>
          ))}
        </svg>
        {LOADING_PIN_POSITIONS.slice(0, landed).map((position, index) => (
          <MapPin key={index} order={index + 1} drop style={position} />
        ))}
      </div>
    </div>
  );
}
