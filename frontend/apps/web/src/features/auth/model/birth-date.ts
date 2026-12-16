import { checkBirthDateInput, type BirthDateStatus } from "./age-check";

/**
 * 생년월일 연 · 월 · 일 세 칸 입력 (2026-12-05 사용자 요청).
 * 칸마다 목록에서 고르거나 직접 입력할 수 있고, 숫자 말고는 받지 않는다.
 * 가입 확인(신규)과 기존 회원 생년월일 화면이 같은 규칙을 쓴다. 실제 날짜 · 만 14세 판정은 백엔드가 최종으로 한다.
 */
export type BirthDatePart = "year" | "month" | "day";
export type BirthDateParts = Record<BirthDatePart, string>;

export const EMPTY_BIRTH_DATE_PARTS: BirthDateParts = { year: "", month: "", day: "" };

/** 폼 필드 이름(가입 확인 Route Handler 와 같은 값). JS 없는 폼 POST 도 세 칸을 그대로 보낸다. */
export const BIRTH_DATE_FIELD: Record<BirthDatePart, string> = {
  year: "birthYear",
  month: "birthMonth",
  day: "birthDay",
};

export const BIRTH_DATE_PART_LENGTH: Record<BirthDatePart, number> = { year: 4, month: 2, day: 2 };

/** 이보다 이른 해는 없는 날짜로 본다(`checkBirthDateInput` 과 같은 기준). */
const MIN_BIRTH_YEAR = 1900;

/** ASCII 숫자만 남기고 칸 길이로 자른다. 한글 · 영문 · 기호 · 전각 숫자는 버린다. */
export function sanitizeBirthDatePart(part: BirthDatePart, value: string): string {
  return value.replace(/[^0-9]/g, "").slice(0, BIRTH_DATE_PART_LENGTH[part]);
}

/**
 * 이 칸을 다 써서 다음 칸으로 포커스를 넘길지.
 * 월은 2자리이거나 2~9 한 자리(뒤에 더 붙을 수 없음)면 넘긴다. 일은 마지막 칸이라 넘기지 않는다.
 */
export function shouldAdvanceBirthDatePart(part: BirthDatePart, value: string): boolean {
  if (part === "year") return value.length === BIRTH_DATE_PART_LENGTH.year;
  if (part === "month") return value.length === 2 || (value.length === 1 && Number(value) >= 2);
  return false;
}

/** 그 달의 마지막 날. 연을 모르면 윤년으로, 월을 모르면 31일로 본다(목록을 미리 줄이지 않기 위함). */
export function daysInMonth(year: number, month: number): number {
  if (!Number.isInteger(month) || month < 1 || month > 12) return 31;
  const safeYear = Number.isInteger(year) ? year : 2000;
  return new Date(safeYear, month, 0).getDate();
}

/** 세 칸이 모두 숫자로만 차 있으면 `YYYYMMDD`, 아니면 null. 한 자리 월 · 일은 0 을 채운다. */
function toDigits({ year, month, day }: BirthDateParts): string | null {
  if (!/^\d{4}$/.test(year) || !/^\d{1,2}$/.test(month) || !/^\d{1,2}$/.test(day)) return null;
  return `${year}${month.padStart(2, "0")}${day.padStart(2, "0")}`;
}

/**
 * 입력 중인 세 칸 상태. 기존 한 칸 검사(`checkBirthDateInput`)와 같은 상태값을 돌려준다.
 * - empty: 세 칸 모두 비었음 · incomplete: 연 4자리 미만이거나 월 · 일이 빔
 * - not_exist: 월 1~12 · 그 달 마지막 날을 벗어남, 1900년 이전 · future: 오늘 이후 · ok
 * @param today 기준일(테스트 주입용).
 */
export function checkBirthDateParts(parts: BirthDateParts, today: Date = new Date()): BirthDateStatus {
  if (!parts.year && !parts.month && !parts.day) return "empty";
  const digits = toDigits(parts);
  if (!digits) return "incomplete";
  return checkBirthDateInput(digits, today);
}

/** 서버로 보낼 `YYYY-MM-DD`. 덜 썼거나 숫자가 아닌 값이 섞여 있으면 null(날짜 실재 여부는 따지지 않는다). */
export function toBirthDateValue(parts: BirthDateParts): string | null {
  const digits = toDigits(parts);
  return digits ? `${digits.slice(0, 4)}-${digits.slice(4, 6)}-${digits.slice(6, 8)}` : null;
}

/** 폼 POST 로 받은 세 칸 값. 없거나 문자열이 아니면 빈 문자열. 값은 다듬지 않는다(검사는 `toBirthDateValue`). */
export function readBirthDatePartsFromForm(form: FormData | null): BirthDateParts {
  const read = (part: BirthDatePart) => {
    const value = form?.get(BIRTH_DATE_FIELD[part]);
    return typeof value === "string" ? value.trim() : "";
  };
  return { year: read("year"), month: read("month"), day: read("day") };
}

const pad2 = (value: number) => String(value).padStart(2, "0");

/** 연 목록: 올해부터 1900년까지 최근 순. */
export function birthYearOptions(today: Date = new Date()): string[] {
  const years: string[] = [];
  for (let year = today.getFullYear(); year >= MIN_BIRTH_YEAR; year -= 1) years.push(String(year));
  return years;
}

/** 월 목록: 01~12. */
export function birthMonthOptions(): string[] {
  return Array.from({ length: 12 }, (_, index) => pad2(index + 1));
}

/** 일 목록: 고른 연 · 월의 마지막 날까지(2월 · 윤년 반영). */
export function birthDayOptions(year: string, month: string): string[] {
  const days = daysInMonth(year.length === 4 ? Number(year) : Number.NaN, month ? Number(month) : Number.NaN);
  return Array.from({ length: days }, (_, index) => pad2(index + 1));
}

/** 입력한 숫자로 시작하는 항목만 남긴다. `01` 처럼 0 을 채운 항목은 0 을 뺀 값(`1`)으로도 맞춘다. */
export function filterBirthDateOptions(options: readonly string[], typed: string): string[] {
  if (!typed) return [...options];
  return options.filter((option) => option.startsWith(typed) || option.replace(/^0/, "").startsWith(typed));
}
