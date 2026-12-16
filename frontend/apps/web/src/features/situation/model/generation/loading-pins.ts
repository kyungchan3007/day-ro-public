/**
 * 만드는 중 지도 핀 순서 (개편 D-50 · D-76 · D-77, 시안 28 핀 모션).
 * 핀 3개가 차례로 꽂히고(240ms 튕김 → 200ms 뒤 번호 도장) 핀 사이 선이 그어진다(420ms).
 * 앞 핀은 0.9초 간격, 마지막 핀은 코스 응답이 온 뒤 꽂힌다. 응답이 먼저 오면 남은 핀이 순서대로 꽂히고 끝난다.
 * 시각은 모두 화면이 열린 때부터 ms.
 */

/** 지도 칸(343 × 190) 안 핀 자리(번호 동그라미 가운데). 장소 수와 상관없이 늘 3개(D-76). */
export const LOADING_MAP_SIZE = { width: 343, height: 190 } as const;
export const LOADING_PIN_POINTS = [
  { x: 112, y: 58 },
  { x: 196, y: 118 },
  { x: 268, y: 48 },
] as const;

/** 앞 핀 사이 간격. */
export const LOADING_PIN_GAP_MS = 900;
/** 핀이 꽂힌 뒤 다음 핀까지 선을 긋기 시작하는 때. */
export const LOADING_LINE_DELAY_MS = 420;
/** 선 긋는 시간(시안 F와 같은 420ms) + 다음 핀이 떨어지기 전 쉼. 다음 핀 직전 이만큼 앞서 선을 긋는다. */
export const LOADING_LINE_LEAD_MS = 480;
/** 핀 떨어짐(240ms) 시작부터 번호 도장(200ms 뒤 240ms)이 끝날 때까지. 이 뒤에 완성. */
export const LOADING_PIN_SETTLE_MS = 440;

export interface LoadingPinTimeline {
  /** 핀마다 꽂히는 때. 아직 모르면(응답 전 마지막 핀) null. */
  pins: (number | null)[];
  /** 핀 k → k+1 선을 긋기 시작하는 때. 다음 핀 때를 모르면 null. */
  lines: (number | null)[];
  /** 완성(제목 바뀜 · 버튼 켜짐 · 진동) 때. 응답 전이면 null. */
  completeAt: number | null;
}

/**
 * 응답 시각 → 핀 · 선 · 완성 때.
 * 움직임 줄이기면 떨어지는 모습 없이 응답 전 핀 2개, 응답 순간 3개 + 완성(끝 상태만).
 * @param readyAt 코스 응답이 온 때. 아직이면 null.
 * @param reduced 움직임 줄이기 설정.
 */
export function getLoadingPinTimeline(readyAt: number | null, reduced = false): LoadingPinTimeline {
  const count = LOADING_PIN_POINTS.length;
  const pins: (number | null)[] = LOADING_PIN_POINTS.map((_, index) => {
    if (index < count - 1) return reduced ? 0 : index * LOADING_PIN_GAP_MS;
    if (readyAt === null) return null;
    return reduced ? Math.max(0, readyAt) : Math.max((count - 1) * LOADING_PIN_GAP_MS, readyAt);
  });
  const lines = pins.slice(0, -1).map((start, index) => {
    const next = pins[index + 1];
    if (start === null || next === null) return null;
    if (reduced) return next;
    return Math.max(start + LOADING_LINE_DELAY_MS, next - LOADING_LINE_LEAD_MS);
  });
  const last = pins[count - 1];
  const completeAt = last === null ? null : reduced ? last : last + LOADING_PIN_SETTLE_MS;
  return { pins, lines, completeAt };
}

/** 지금까지 꽂힌 핀 수 · 그어진 선 수 · 완성 여부. */
export function getLoadingPinProgress(timeline: LoadingPinTimeline, elapsed: number) {
  const reached = (at: number | null) => at !== null && at <= elapsed;
  return {
    landed: timeline.pins.filter(reached).length,
    drawn: timeline.lines.filter(reached).length,
    complete: reached(timeline.completeAt),
  };
}

/** 앞으로 화면을 다시 그려야 할 때 목록(겹침 없이 오름차순). */
export function getLoadingPinEvents(timeline: LoadingPinTimeline): number[] {
  const all = [...timeline.pins, ...timeline.lines, timeline.completeAt].filter(
    (at): at is number => at !== null,
  );
  return [...new Set(all)].sort((a, b) => a - b);
}

/** 핀 끝 위치를 지도 칸 기준 백분율로(지도 칸 폭이 바뀌어도 그림과 맞게). */
export const LOADING_PIN_POSITIONS = LOADING_PIN_POINTS.map(({ x, y }) => ({
  left: `${((x / LOADING_MAP_SIZE.width) * 100).toFixed(2)}%`,
  top: `${((y / LOADING_MAP_SIZE.height) * 100).toFixed(2)}%`,
}));

/**
 * 핀 k → k+1 선: 시작 핀 끝(x · y) · 길이 · 각도(도).
 * 선은 시작점에 놓고 돌려 그린 뒤 가로로 늘려 긋는다(transform 만 쓰기, D-23).
 */
export const LOADING_PIN_LINES = LOADING_PIN_POINTS.slice(0, -1).map((from, index) => {
  const to = LOADING_PIN_POINTS[index + 1];
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  return { x: from.x, y: from.y, length: Math.hypot(dx, dy), angle: (Math.atan2(dy, dx) * 180) / Math.PI };
});
