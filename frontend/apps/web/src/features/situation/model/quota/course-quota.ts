import * as z from "zod/mini";

import { placeCandidateSchema, type PlaceCandidate } from "@/shared/api/openapi/dayro.openapi";
import type { SituationAnswers } from "@/entities/course";
import { COURSE_RETRY_LIMIT } from "../generation/retry-policy";
import { courseFlowAnswersSchema } from "../course-flow";

/**
 * 코스 만들기 · 다른 코스 보기 남은 횟수와 마지막 결과 (features/situation/model/quota, 2026-12-13).
 *
 * 백엔드에 남은 횟수 조회 API 가 없어 마지막으로 받은 응답을 기기에 남겨 상황 단계에서 미리 보여준다.
 * 횟수 창은 백엔드 `PersonalQuota` 와 같다 — 그 사람의 첫 사용부터 24시간, 지나면 한도로 돌아간다.
 * 이 모듈은 순수 함수만 둔다. 저장은 `lib/course-quota-storage`, React 연결은 `hooks/useCourseQuota`.
 */

export const COURSE_QUOTA_VERSION = 1;
/** 백엔드 quota.course.generate-limit 기본값(3)과 함께 유지한다. */
export const COURSE_GENERATE_LIMIT = 3;
/** 백엔드 PersonalQuota 창 · 추천 세션 TTL. */
export const COURSE_QUOTA_WINDOW_MS = 24 * 60 * 60 * 1000;

export interface CourseQuotaCounter {
  /** 마지막으로 안 남은 횟수. */
  remaining: number;
  /** 창 시작 시각. 첫 사용 응답을 봤으면 정확한 값, 못 봤으면 이 기기가 처음 본 때(실제보다 늦을 수 있음). */
  windowStartedAt: number;
}

export interface CourseLastResult {
  requestId: string;
  answers: SituationAnswers;
  candidates: PlaceCandidate[];
  /** 결과 화면에서 고르던 카드(선택 순서). */
  selectedPlaceIds: string[];
  /** 추천 세션이 처음 만들어진 때(백엔드 세션 TTL 기준). */
  requestCreatedAt: number;
}

export interface CourseQuotaState {
  version: typeof COURSE_QUOTA_VERSION;
  generations?: CourseQuotaCounter;
  retries?: CourseQuotaCounter;
  lastResult?: CourseLastResult;
}

/** 추천받기 판정 — open: 만들기 가능 / limit: 만들기 끝, 마지막 결과로 이어 감(시트) / blocked: 비활성. */
export type CourseGenerateGate = "open" | "limit" | "blocked";

const countSchema = z.number().check(z.int(), z.gte(0));
const counterSchema = z.object({ remaining: countSchema, windowStartedAt: z.number() });
const lastResultSchema = z.object({
  requestId: z.string().check(z.minLength(1)),
  answers: courseFlowAnswersSchema,
  candidates: z.array(placeCandidateSchema),
  selectedPlaceIds: z.array(z.string()),
  requestCreatedAt: z.number(),
});

export function createEmptyCourseQuotaState(): CourseQuotaState {
  return { version: COURSE_QUOTA_VERSION };
}

function parseOptional<T>(value: unknown, parse: (item: unknown) => T): T | undefined {
  if (value == null) {
    return undefined;
  }
  try {
    return parse(value);
  } catch {
    return undefined;
  }
}

/**
 * 저장소에서 읽은 값을 검증한다. 깨진 항목만 버린다.
 * @param raw JSON.parse 결과.
 */
export function parseCourseQuotaState(raw: unknown): CourseQuotaState {
  if (typeof raw !== "object" || raw === null) {
    return createEmptyCourseQuotaState();
  }
  const value = raw as Record<string, unknown>;
  if (value.version !== COURSE_QUOTA_VERSION) {
    return createEmptyCourseQuotaState();
  }
  const generations = parseOptional(value.generations, (item) => counterSchema.parse(item));
  const retries = parseOptional(value.retries, (item) => counterSchema.parse(item));
  const lastResult = parseOptional(value.lastResult, (item) => lastResultSchema.parse(item) as CourseLastResult);
  return {
    version: COURSE_QUOTA_VERSION,
    ...(generations ? { generations } : {}),
    ...(retries ? { retries } : {}),
    ...(lastResult ? { lastResult } : {}),
  };
}

function isWindowOpen(counter: CourseQuotaCounter | undefined, now: number): counter is CourseQuotaCounter {
  return counter != null && counter.windowStartedAt <= now && now - counter.windowStartedAt < COURSE_QUOTA_WINDOW_MS;
}

/**
 * 지금 남은 횟수. 저장값이 없거나 창(24시간)이 지났으면 한도.
 * @param counter 저장 카운터.
 * @param limit 한도.
 * @param now 기준 시각.
 */
export function resolveRemaining(counter: CourseQuotaCounter | undefined, limit: number, now: number): number {
  return isWindowOpen(counter, now) ? Math.min(counter.remaining, limit) : limit;
}

/**
 * 응답에서 받은 남은 횟수로 카운터를 갱신한다(백엔드 창 규칙과 같게).
 * - 아무것도 안 씀(remaining ≥ 한도) → 카운터 없음(한도)
 * - 이 응답이 창의 첫 사용(consumed 이고 remaining = 한도 - 1) → 창 시작 = 지금
 * - 그 밖 → 살아 있는 창이면 그 시작 유지, 아니면 지금
 * @param previous 이전 카운터.
 * @param remaining 응답의 남은 횟수.
 * @param limit 한도.
 * @param consumed 이 응답이 이 카운터를 1회 차감한 응답인지(만들기 응답 → 만들기, 다른 코스 보기 응답 → 다른 코스 보기).
 * @param now 기준 시각.
 */
export function recordCounter(
  previous: CourseQuotaCounter | undefined,
  remaining: number,
  limit: number,
  consumed: boolean,
  now: number,
): CourseQuotaCounter | undefined {
  if (remaining >= limit) {
    return undefined;
  }
  if (consumed && remaining === limit - 1) {
    return { remaining, windowStartedAt: now };
  }
  return { remaining, windowStartedAt: isWindowOpen(previous, now) ? previous.windowStartedAt : now };
}

function withCounter(
  state: CourseQuotaState,
  key: "generations" | "retries",
  counter: CourseQuotaCounter | undefined,
): CourseQuotaState {
  const next = { ...state };
  if (counter) {
    next[key] = counter;
  } else {
    delete next[key];
  }
  return next;
}

export interface CourseQuotaResponseInput {
  kind: "initial" | "retry";
  requestId: string;
  remainingRetries: number;
  /** 없으면(예전 응답) 만들기 카운터는 그대로 둔다. */
  remainingGenerations?: number;
  places: PlaceCandidate[];
  answers: SituationAnswers;
}

/**
 * 생성 · 다른 코스 보기 성공 응답을 반영한다 — 두 카운터와 마지막 결과(선택은 비움).
 * @param state 현재 상태.
 * @param input 응답 요약.
 * @param now 기준 시각.
 */
export function recordCourseQuotaResponse(
  state: CourseQuotaState,
  input: CourseQuotaResponseInput,
  now: number,
): CourseQuotaState {
  const consumedGeneration = input.kind === "initial";
  let next = withCounter(
    state,
    "retries",
    recordCounter(state.retries, input.remainingRetries, COURSE_RETRY_LIMIT, !consumedGeneration, now),
  );
  if (input.remainingGenerations != null) {
    next = withCounter(
      next,
      "generations",
      recordCounter(state.generations, input.remainingGenerations, COURSE_GENERATE_LIMIT, consumedGeneration, now),
    );
  }
  const previous = state.lastResult;
  const requestCreatedAt =
    input.kind === "retry" && previous?.requestId === input.requestId ? previous.requestCreatedAt : now;
  return {
    ...next,
    lastResult: {
      requestId: input.requestId,
      answers: input.answers,
      candidates: input.places,
      selectedPlaceIds: [],
      requestCreatedAt,
    },
  };
}

/**
 * 한도 거절(429)을 반영한다 — 그 카운터를 0 으로.
 * @param state 현재 상태.
 * @param kind generations: 코스 만들기 한도 · retries: 다른 코스 보기 한도.
 * @param now 기준 시각.
 */
export function recordCourseQuotaExhausted(
  state: CourseQuotaState,
  kind: "generations" | "retries",
  now: number,
): CourseQuotaState {
  const limit = kind === "generations" ? COURSE_GENERATE_LIMIT : COURSE_RETRY_LIMIT;
  return withCounter(state, kind, recordCounter(state[kind], 0, limit, false, now));
}

function sameCandidates(a: readonly PlaceCandidate[], b: readonly PlaceCandidate[]): boolean {
  return a.length === b.length && a.every((place, index) => place.placeId === b[index]?.placeId);
}

/**
 * 결과 화면에서 고른 카드를 마지막 결과에 남긴다. 같은 추천 · 같은 후보 화면일 때만(예전 화면의 선택이 덮어쓰지 않게).
 * @param state 현재 상태.
 * @param requestId 결과 화면의 추천 id.
 * @param candidates 결과 화면의 후보.
 * @param selected 고른 카드(순서대로).
 * @returns 바뀌지 않으면 같은 상태.
 */
export function recordCourseQuotaSelection(
  state: CourseQuotaState,
  requestId: string,
  candidates: readonly PlaceCandidate[],
  selected: readonly PlaceCandidate[],
): CourseQuotaState {
  const last = state.lastResult;
  if (!last || last.requestId !== requestId || !sameCandidates(last.candidates, candidates)) {
    return state;
  }
  const ids = selected.map((place) => place.placeId).filter((id) => last.candidates.some((c) => c.placeId === id));
  if (ids.length === last.selectedPlaceIds.length && ids.every((id, index) => id === last.selectedPlaceIds[index])) {
    return state;
  }
  return { ...state, lastResult: { ...last, selectedPlaceIds: ids } };
}

/**
 * 이어 갈 수 있는 마지막 결과. 추천 세션(24시간)이 지났으면 없음.
 * @param state 현재 상태.
 * @param now 기준 시각.
 */
export function resolveLastResult(state: CourseQuotaState, now: number): CourseLastResult | null {
  const last = state.lastResult;
  if (!last || last.candidates.length === 0) {
    return null;
  }
  const age = now - last.requestCreatedAt;
  return age >= 0 && age < COURSE_QUOTA_WINDOW_MS ? last : null;
}

/** 마지막 결과의 고른 카드(후보 순서가 아니라 고른 순서). */
export function selectedLastResultPlaces(last: CourseLastResult): PlaceCandidate[] {
  return last.selectedPlaceIds
    .map((id) => last.candidates.find((place) => place.placeId === id))
    .filter((place): place is PlaceCandidate => place != null);
}

export interface CourseQuotaView {
  /** 코스 만들기 남은 횟수(모르면 한도). */
  generations: number;
  /** 다른 코스 보기 남은 횟수(모르면 한도). */
  retries: number;
  lastResult: CourseLastResult | null;
  gate: CourseGenerateGate;
}

/**
 * 추천받기 판정.
 * @param generations 코스 만들기 남은 횟수.
 * @param retries 다른 코스 보기 남은 횟수.
 * @param hasLastResult 이어 갈 마지막 결과가 있는지.
 */
export function resolveCourseGenerateGate(
  generations: number,
  retries: number,
  hasLastResult: boolean,
): CourseGenerateGate {
  if (generations > 0) {
    return "open";
  }
  return hasLastResult && retries > 0 ? "limit" : "blocked";
}

/**
 * 화면이 쓰는 남은 횟수 · 판정 묶음.
 * @param state 저장 상태.
 * @param now 기준 시각.
 */
export function resolveCourseQuotaView(state: CourseQuotaState, now: number): CourseQuotaView {
  const generations = resolveRemaining(state.generations, COURSE_GENERATE_LIMIT, now);
  const retries = resolveRemaining(state.retries, COURSE_RETRY_LIMIT, now);
  const lastResult = resolveLastResult(state, now);
  return { generations, retries, lastResult, gate: resolveCourseGenerateGate(generations, retries, lastResult != null) };
}

/**
 * 지금 이후 처음으로 판정이 바뀌는 시각 — 횟수 창 · 마지막 결과 중 가장 먼저 끝나는 때(Codex F-01).
 * 화면이 열린 채 24시간 경계를 넘으면 이 시각에 다시 따진다.
 * @param state 저장 상태.
 * @param now 기준 시각.
 * @returns 바뀔 시각. 바뀔 것이 없으면 null.
 */
export function nextCourseQuotaChangeAt(state: CourseQuotaState, now: number): number | null {
  const ends = [state.generations?.windowStartedAt, state.retries?.windowStartedAt, state.lastResult?.requestCreatedAt]
    .filter((start): start is number => start != null)
    .map((start) => start + COURSE_QUOTA_WINDOW_MS)
    .filter((end) => end > now);
  return ends.length > 0 ? Math.min(...ends) : null;
}
