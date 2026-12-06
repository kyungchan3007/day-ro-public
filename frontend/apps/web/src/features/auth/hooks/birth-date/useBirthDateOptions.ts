"use client";

import { useMemo } from "react";

import { birthDayOptions, birthMonthOptions, birthYearOptions } from "../../model/birth-date";

/**
 * 생년월일 세 칸의 펼침 목록 항목. 일 목록은 고른 연 · 월에 맞춘다(윤년 · 달 길이).
 * @param year 지금 연 칸 값.
 * @param month 지금 월 칸 값.
 */
export function useBirthDateOptions(year: string, month: string) {
  const years = useMemo(() => birthYearOptions(), []);
  const months = useMemo(() => birthMonthOptions(), []);
  const days = useMemo(() => birthDayOptions(year, month), [year, month]);
  return { years, months, days };
}
