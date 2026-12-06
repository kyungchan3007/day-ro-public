"use client";

import { useStorageReset } from "../../hooks/withdraw/useStorageReset";

/** 화면 없는 정리 조각. 루트 layout 에서 한 번만 마운트한다(issue #391 PR4b). */
export function StorageReset() {
  useStorageReset();
  return null;
}
