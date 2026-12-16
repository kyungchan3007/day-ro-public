import type { SituationAnswers } from "@/entities/course";
import { situationStatic } from "@/shared/static/situation";

/**
 * 확정 코스 목록 제목 (시안 14 "연남동 데이트 코스 · 3곳").
 * 2026-12-13 사용자 결정: 목적 자리는 고른 목적 이름(데이트 · 소개팅 · 친구와 놀기 · 기념일). 동네는 늘 고른다(구만으로 생성 불가).
 */
export function courseListTitle(answers: SituationAnswers, count: number): string {
  const place = answers.region?.dong ?? answers.region?.label;
  const purpose = answers.purpose ? situationStatic.loading.pending.purposeNouns[answers.purpose] : undefined;
  const head = [place, purpose, "코스"].filter(Boolean).join(" ");
  return `${head} · ${count}곳`;
}
