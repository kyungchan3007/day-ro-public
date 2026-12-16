import type { CoursePoint } from "@/entities/course";

/**
 * 확정 코스 지도 핀 · 선 순서 (시안 28 "확정 코스 · 찜한 상세", 화면 들어올 때 한 번).
 * 시안 값: 핀 0 · 600 · 1100ms, 선 300 · 800ms(각 420ms 감속). 4곳 이상은 같은 간격(500ms)으로 잇는다.
 */
export const PIN_LINE_DRAW_MS = 420;

export function pinDropDelay(index: number): number {
  return index === 0 ? 0 : 100 + 500 * index;
}

export function lineDrawDelay(index: number): number {
  return 300 + 500 * index;
}

/** 핀을 장소로 알아보는 키 — 순서가 바뀌어도 같은 장소면 같은 핀(자리에 그대로). */
export function pinKey(point: CoursePoint): string {
  return `${point.latitude},${point.longitude},${point.name}`;
}

/**
 * 지도 다시 그리기 방식.
 * - "enter": 처음 · 장소가 바뀜 → 핀이 차례로 떨어져 꽂히고 선이 차례로 그려짐
 * - "reorder": 같은 장소 순서만 바뀜 → 핀은 자리에 두고 번호만 굴림 · 선은 다시 그림(시안 28 · 모션 규칙 H)
 */
export function pinSceneMode(previous: readonly string[], next: readonly string[]): "enter" | "reorder" {
  if (previous.length === 0 || previous.length !== next.length) return "enter";
  const before = new Set(previous);
  return next.every((key) => before.has(key)) ? "reorder" : "enter";
}

/** 감속 곡선(--ease-out-soft 근사) 위 t(0~1) 시점의 선 끝 위치. */
export function lineTip(
  from: { latitude: number; longitude: number },
  to: { latitude: number; longitude: number },
  t: number,
): { latitude: number; longitude: number } {
  const clamped = Math.min(Math.max(t, 0), 1);
  const eased = 1 - Math.pow(1 - clamped, 3);
  return {
    latitude: from.latitude + (to.latitude - from.latitude) * eased,
    longitude: from.longitude + (to.longitude - from.longitude) * eased,
  };
}
