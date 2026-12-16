import { to24Minutes } from "@/shared/lib/time";
import type { Time, TimeRange } from "@/entities/course";

export { to24Minutes };

export const pad2 = (n: number): string => String(n).padStart(2, "0");
/** 데이트 길이 정책: 최소 2시간 ~ 최대 12시간. */
export const MIN_SITUATION_DURATION_MINUTES = 2 * 60;
export const MAX_SITUATION_DURATION_MINUTES = 12 * 60;

/** "6:55" 형태(분만 2자리). meridiem 은 별도 표기. */
export const formatClock = (t: Time): string => `${t.hour}:${pad2(t.minute)}`;

/**
 * 데이트 길이(분).
 * 종료가 시작보다 이르거나 같으면 자정을 넘긴 것으로 보고 24시간을 더한다(익일).
 * 예: 오후 6시 → 오전 2시 = 8시간, 오전 12시 → 오전 4시 = 4시간.
 */
export function durationMinutes(range: TimeRange): number {
  const diff = to24Minutes(range.end) - to24Minutes(range.start);
  return diff <= 0 ? diff + 24 * 60 : diff;
}

/** 종료가 자정을 넘겨 다음날인지 여부. */
export function isOvernight(range: TimeRange): boolean {
  return to24Minutes(range.end) <= to24Minutes(range.start);
}

/** 분 → "8시간 30분" / "8시간" / "30분". */
export function formatDuration(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h === 0) return `${m}분`;
  if (m === 0) return `${h}시간`;
  return `${h}시간 ${m}분`;
}

/** "오전 6:55 ~ 오후 12:55 · 6시간" (3단계 고른 조건 상자 시간 줄, 시안 10). */
export function formatTimeRangeLine(range: TimeRange): string {
  const { start, end } = range;
  return `${start.meridiem} ${formatClock(start)} ~ ${end.meridiem} ${formatClock(end)} · ${formatDuration(durationMinutes(range))}`;
}

/** 분 → 시간 · 분 숫자(함께하는 시간 굴림용, D-45). */
export function splitDuration(minutes: number): { hours: number; minutes: number } {
  return { hours: Math.floor(minutes / 60), minutes: minutes % 60 };
}

export function exceedsMaxDuration(range: TimeRange): boolean {
  return durationMinutes(range) > MAX_SITUATION_DURATION_MINUTES;
}

/** 최소 데이트 길이(2시간) 미만인지. */
export function belowMinDuration(range: TimeRange): boolean {
  return durationMinutes(range) < MIN_SITUATION_DURATION_MINUTES;
}
