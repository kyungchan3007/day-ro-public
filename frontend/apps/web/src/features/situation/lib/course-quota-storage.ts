import { safeStorage } from "@/shared/lib/safe-storage";
import { STORAGE_KEYS } from "@/shared/config/storage-keys";

import {
  createEmptyCourseQuotaState,
  parseCourseQuotaState,
  type CourseQuotaState,
} from "../model/quota/course-quota";

/** localStorage 키. 탭을 닫아도 남아 다음 방문의 상황 단계에서 남은 횟수 · 마지막 결과를 쓴다(2026-12-13). */
export const COURSE_QUOTA_STORAGE_KEY = STORAGE_KEYS.courseQuota;

/**
 * 화면이 읽는 값: 상태 + 그 상태를 따질 기준 시각.
 * 기준 시각은 상태가 바뀔 때 · 다른 탭이 바꿀 때 · 화면으로 돌아올 때 · 창이 끝날 때 새로 잡는다(Codex F-01).
 */
export interface CourseQuotaSnapshot {
  state: CourseQuotaState;
  now: number;
}

type Listener = () => void;

const SERVER_SNAPSHOT: CourseQuotaSnapshot = { state: createEmptyCourseQuotaState(), now: 0 };
let snapshot: CourseQuotaSnapshot | null = null;
/** 마지막으로 저장소와 맞춘 원문. 다르면 다른 탭이 바꾼 것이라 다시 읽는다(Codex F-02). */
let syncedRaw: string | null = null;
const listeners = new Set<Listener>();

function parseRaw(raw: string | null): CourseQuotaState {
  if (!raw) {
    return createEmptyCourseQuotaState();
  }
  try {
    return parseCourseQuotaState(JSON.parse(raw));
  } catch {
    // 손상 데이터는 빈 상태로 시작한다.
    return createEmptyCourseQuotaState();
  }
}

/**
 * 저장소 원문이 마지막으로 맞춘 것과 다르면(다른 탭 기록 · 삭제) 다시 읽은 상태, 같으면 메모리 상태.
 * 기록에 실패한 문서(저장소 차단)는 원문이 그대로라 메모리 상태로 이어간다.
 */
function readLatest(): { state: CourseQuotaState; raw: string | null } {
  const raw = safeStorage.read("localStorage", COURSE_QUOTA_STORAGE_KEY);
  if (snapshot && raw === syncedRaw) {
    return { state: snapshot.state, raw };
  }
  return { state: parseRaw(raw), raw };
}

/** 메모리 값을 바꾸고 알린다. raw 는 이 상태와 맞는 저장소 원문. */
function publish(state: CourseQuotaState, raw: string | null): void {
  syncedRaw = raw;
  snapshot = { state, now: Date.now() };
  listeners.forEach((listener) => listener());
}

/**
 * 현재 상태와 기준 시각. 처음 1회 저장소에서 읽고, 이후엔 바뀔 때만 새 값(같은 참조 유지).
 * @returns 서버에서는 항상 빈 상태.
 */
export function getCourseQuotaSnapshot(): CourseQuotaSnapshot {
  if (typeof window === "undefined") {
    return SERVER_SNAPSHOT;
  }
  if (!snapshot) {
    const { state, raw } = readLatest();
    syncedRaw = raw;
    snapshot = { state, now: Date.now() };
  }
  return snapshot;
}

/** 서버 렌더 · hydration 용 빈 값(같은 참조). */
export function getServerCourseQuotaSnapshot(): CourseQuotaSnapshot {
  return SERVER_SNAPSHOT;
}

/** 현재 상태(저장소의 최신 기록 기준). 누르는 순간 다시 따질 때 쓴다. */
export function getCourseQuotaState(): CourseQuotaState {
  if (typeof window === "undefined") {
    return SERVER_SNAPSHOT.state;
  }
  getCourseQuotaSnapshot();
  return readLatest().state;
}

/**
 * 상태를 갱신하고 저장소에 기록한다. 다른 탭이 먼저 바꿨으면 그 값 위에서 갱신한다(Codex F-02).
 * 바뀌지 않으면 기록 · 알림을 하지 않는다. 기록 실패(저장소 차단 · 용량 초과)는 같은 문서 안 메모리 상태로 이어간다.
 * @param update 이전 상태를 받아 새 상태를 돌려주는 순수 함수.
 */
export function updateCourseQuotaState(
  update: (state: CourseQuotaState) => CourseQuotaState,
): CourseQuotaState {
  getCourseQuotaSnapshot();
  const latest = readLatest();
  const next = update(latest.state);
  if (next === latest.state) {
    if (latest.raw !== syncedRaw) {
      publish(latest.state, latest.raw);
    }
    return latest.state;
  }
  const raw = JSON.stringify(next);
  publish(next, safeStorage.write("localStorage", COURSE_QUOTA_STORAGE_KEY, raw) ? raw : latest.raw);
  return next;
}

/** 기준 시각을 지금으로 다시 잡는다(화면 복귀 · 창 끝). 다른 탭 기록도 함께 맞춘다. */
export function refreshCourseQuotaClock(): void {
  if (typeof window === "undefined") {
    return;
  }
  getCourseQuotaSnapshot();
  const { state, raw } = readLatest();
  publish(state, raw);
}

function onStorage(event: StorageEvent): void {
  if (event.key === null || event.key === COURSE_QUOTA_STORAGE_KEY) {
    refreshCourseQuotaClock();
  }
}

function onVisible(): void {
  if (document.visibilityState === "visible") {
    refreshCourseQuotaClock();
  }
}

/**
 * 구독. 첫 구독(화면으로 다시 들어옴)이면 구독이 없던 동안 놓친 다른 탭 기록 · 흐른 시간을 맞춘다(Codex R-01).
 * React 는 구독 직후 값을 다시 읽어 바뀌었으면 다시 그린다.
 */
export function subscribeCourseQuotaState(listener: Listener): () => void {
  if (listeners.size === 0 && typeof window !== "undefined") {
    window.addEventListener("storage", onStorage);
    document.addEventListener("visibilitychange", onVisible);
    if (snapshot) {
      const { state, raw } = readLatest();
      syncedRaw = raw;
      snapshot = { state, now: Date.now() };
    }
  }
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0 && typeof window !== "undefined") {
      window.removeEventListener("storage", onStorage);
      document.removeEventListener("visibilitychange", onVisible);
    }
  };
}

/** 테스트 전용: 메모리 값을 비워 다음 접근 시 저장소에서 다시 읽게 한다. */
export function resetCourseQuotaStateCacheForTest(): void {
  snapshot = null;
  syncedRaw = null;
  listeners.clear();
}
