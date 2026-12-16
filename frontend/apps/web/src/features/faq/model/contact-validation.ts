/**
 * 문의하기 폼 검증 규칙 — 순수 로직 (features/faq).
 *
 * 시안(HTML) 기준: 제목·내용 필수, 이메일 형식 검증, 내용 최대 3,000자.
 * 폼은 제출할 때 `firstContactProblem` 으로 안내할 칸을 고르고, 글자수 상태를 계산한다.
 * 제한값 · 이메일 형식은 문의 zod 계약(dayro.openapi.ts)과 같은 상수를 쓴다(issue #229).
 */
import { INQUIRY_EMAIL_PATTERN, INQUIRY_LIMITS } from "@/shared/api/openapi/dayro.openapi";

/** 문의 내용 최대 글자 수. */
export const CONTACT_BODY_MAX = INQUIRY_LIMITS.bodyMax;
/**
 * 내용 글자 수 표시 "38 / 3,000"(시안 22 라벨 오른쪽).
 * @param length 지금 글자 수.
 */
export function formatContactBodyCount(length: number): string {
  return `${length.toLocaleString("ko-KR")} / ${CONTACT_BODY_MAX.toLocaleString("ko-KR")}`;
}

/** 문의 제목 최대 글자 수. */
export const CONTACT_SUBJECT_MAX = INQUIRY_LIMITS.subjectMax;

export interface ContactDraft {
  subject: string;
  body: string;
  email: string;
}

/** 제목 형식이 유효한지. */
export function isValidSubject(subject: string): boolean {
  const trimmed = subject.trim();
  return trimmed.length > 0 && trimmed.length <= CONTACT_SUBJECT_MAX;
}

/** 이메일 형식이 유효한지. 계약과 같이 254자를 넘으면 무효(issue #229). */
export function isValidEmail(email: string): boolean {
  const trimmed = email.trim();
  return trimmed.length <= INQUIRY_LIMITS.emailMax && INQUIRY_EMAIL_PATTERN.test(trimmed);
}

/** 안내할 수 있는 입력 칸. */
export type ContactField = "subject" | "body" | "email";

/**
 * 처음 걸린 입력 문제(제목 → 내용 → 이메일 순). 없으면 null.
 * 제출 버튼은 늘 눌리고, 문제가 있으면 이 칸을 토스트로 안내하고 포커스를 옮긴다.
 */
export function firstContactProblem({ subject, body, email }: ContactDraft): ContactField | null {
  if (!isValidSubject(subject)) return "subject";
  if (body.trim().length === 0) return "body";
  if (!isValidEmail(email)) return "email";
  return null;
}


/**
 * 제목 입력을 최대 길이로 자르고, 한도 도달 여부를 함께 반환한다.
 * @returns value(최대 길이로 절단), atLimit(한도 도달로 경고 노출 대상)
 */
export function clampContactSubject(
  raw: string,
): { value: string; atLimit: boolean } {
  if (raw.length >= CONTACT_SUBJECT_MAX) {
    return { value: raw.slice(0, CONTACT_SUBJECT_MAX), atLimit: true };
  }
  return { value: raw, atLimit: false };
}

/**
 * 내용 입력을 최대 길이로 자르고, 한도 도달 여부를 함께 반환한다.
 * @returns value(최대 길이로 절단), atLimit(한도 도달로 경고 노출 대상)
 */
export function clampContactBody(raw: string): { value: string; atLimit: boolean } {
  if (raw.length >= CONTACT_BODY_MAX) {
    return { value: raw.slice(0, CONTACT_BODY_MAX), atLimit: true };
  }
  return { value: raw, atLimit: false };
}
