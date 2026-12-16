import Image from "next/image";

import { cn } from "@dayro/ui";

/**
 * 데이로 스팟 일러스트(3D 보라 계열) 레지스트리. 이름 → 원본 크기(px, 비율 계산용). 파일은 `public/illustration/<이름>.webp`.
 * 정적 import 로 두면 이미지마다 흐린 미리보기 data URL 이 JS 에 박혀 모든 화면 공용 청크로 들어가서(번들 예산),
 * 주소 문자열 + 원본 크기로 그린다(2026-12-12, 3D 아이콘과 같은 이유).
 */
const ILLUSTRATIONS = {
  /** 지도·캘린더를 보며 데이트를 계획하는 커플 (icon_2a). */
  "date-planning": { width: 252, height: 260 },
  /** 장소 체크리스트 클립보드 + 돋보기 (icon_2b). */
  "place-checklist": { width: 273, height: 272 },
  /** 지도 위 위치 핀 (icon_3a). */
  "map-pin": { width: 267, height: 159 },
  /** 하트 말풍선 (icon_3b). */
  "chat-heart": { width: 267, height: 159 },
  /** 지도·나침반·핀·로봇 (인트로/진입 스팟). */
  intro: { width: 280, height: 216 },
} as const;

export type IllustrationName = keyof typeof ILLUSTRATIONS;

export interface IllustrationProps {
  /** 렌더할 일러스트 이름. */
  name: IllustrationName;
  /**
   * 렌더 폭(px). 높이는 원본 비율로 자동 계산.
   * `height` 와 함께 주면 둘 다 그대로 사용. 아무것도 없으면 width=160.
   */
  width?: number;
  /** 렌더 높이(px). 폭은 원본 비율로 자동 계산. */
  height?: number;
  /** LCP 최적화가 필요한 진입 화면에서 true. 기본 false. */
  priority?: boolean;
  /** 의미를 전달하는 경우 지정. 기본은 장식용("") 이다. */
  alt?: string;
  className?: string;
}

/**
 * 공용 일러스트 컴포넌트.
 *
 * 여러 화면(홈 카드·상황입력 등)에서 재사용되는 3D 스팟 이미지를 한 곳에서 관리한다.
 * 사이즈는 `width`/`height` prop 으로 동적 조절하며 원본 비율을 유지한다.
 *
 * @example
 * <Illustration name="date-planning" width={160} />
 * <Illustration name="map-pin" height={96} priority />
 */
export function Illustration({
  name,
  width,
  height,
  priority = false,
  alt = "",
  className,
}: IllustrationProps) {
  const asset = ILLUSTRATIONS[name];
  const ratio = asset.width / asset.height;

  let renderWidth: number;
  let renderHeight: number;
  if (width != null && height != null) {
    renderWidth = width;
    renderHeight = height;
  } else if (height != null) {
    renderHeight = height;
    renderWidth = Math.round(height * ratio);
  } else {
    renderWidth = width ?? 160;
    renderHeight = Math.round(renderWidth / ratio);
  }

  return (
    <Image
      src={`/illustration/${name}.webp`}
      alt={alt}
      width={renderWidth}
      height={renderHeight}
      priority={priority}
      className={cn(className)}
    />
  );
}
