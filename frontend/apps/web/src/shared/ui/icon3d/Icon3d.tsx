import Image from "next/image";

import { cn } from "@dayro/ui";

/**
 * 작은 3D 아이콘 레지스트리 (2026-12 디자인 개편 D-08~D-10).
 * - 3dicons color(CC0), 포크 · 나이프만 Microsoft Fluent 3D(MIT)
 * - 이름은 모양 그대로 둔다(도메인 뜻 → 아이콘 짝은 쓰는 쪽 owner 가 정한다)
 * - 원본 192px webp, 화면에는 그보다 작게 그린다
 * - 파일은 `public/icon3d/` (출처 · 라이선스: `public/icon3d/LICENSE.md`). 정적 import 로 두면 이미지마다 흐린 미리보기
 *   data URL 이 JS 에 박혀(13개 ≈ 7KB) 모든 화면 공용 청크로 들어가 번들 예산을 넘겨서 주소 문자열로 그린다(2026-12-12)
 */
export type Icon3dName =
  | "bag"
  | "chat"
  | "clock"
  | "cup"
  | "fire"
  | "fork-knife"
  | "gift"
  | "glass"
  | "heart"
  | "map-pin"
  | "moon"
  | "palette"
  | "sun";

export interface Icon3dProps {
  /** 그릴 아이콘 이름. */
  name: Icon3dName;
  /** 한 변 크기(px). 정사각형. 기본 24. */
  size?: number;
  /** 의미를 전달하면 지정. 기본은 장식("")이라 읽기 프로그램이 건너뛴다. */
  alt?: string;
  /** 첫 화면 LCP 영역에서만 true. 기본 false(지연 로딩). */
  priority?: boolean;
  className?: string;
}

/**
 * 공용 3D 아이콘. 이모지 · 선 아이콘 자리를 대신한다.
 *
 * @example
 * <Icon3d name="clock" size={20} />
 */
export function Icon3d({ name, size = 24, alt = "", priority = false, className }: Icon3dProps) {
  return (
    <Image
      src={`/icon3d/${name}.webp`}
      alt={alt}
      width={size}
      height={size}
      priority={priority}
      draggable={false}
      className={cn("inline-block shrink-0 select-none", className)}
    />
  );
}
