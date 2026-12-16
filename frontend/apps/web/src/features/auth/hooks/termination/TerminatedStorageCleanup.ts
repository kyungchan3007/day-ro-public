"use client";

import { useEffect } from "react";
import { clearDayroStorageAreas } from "../../model/termination";

/** 해지 화면에서만 실행한다. 일반 만료/로그아웃에서는 마운트하지 않는다. */
export function TerminatedStorageCleanup() {
  useEffect(() => {
    // 저장소 차단 시에도 안내는 표시한다.
    clearDayroStorageAreas();
  }, []);
  return null;
}
