"use client";

import { useSyncExternalStore } from "react";

const QUERY = "(prefers-reduced-motion: reduce)";

function subscribe(onChange: () => void): () => void {
  if (typeof window === "undefined" || !window.matchMedia) return () => {};
  const media = window.matchMedia(QUERY);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

function getSnapshot(): boolean {
  return typeof window !== "undefined" && !!window.matchMedia && window.matchMedia(QUERY).matches;
}

/** 서버 · 첫 하이드레이션은 "줄이기" 로 본다 → 숫자가 끝 값으로 그려져 깜빡임 · 불일치가 없다. */
function getServerSnapshot(): boolean {
  return true;
}

/** 운영체제 "동작 줄이기" 설정(D-23). 스크립트로 움직이는 조각(숫자 카운트업)만 쓴다 — CSS 조각은 미디어 쿼리로 처리. */
export function usePrefersReducedMotion(): boolean {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
