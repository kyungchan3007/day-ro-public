import { safeStorage } from "@/shared/lib/safe-storage";

/**
 * 홈 바로가기 → 상황 입력 한 번 전달값의 공통 보관 규칙 (issue #332 목적 · 많이 찾는 동네).
 * 사용자 활동 정보라 주소에 싣지 않고(ADR-26), 같은 탭의 sessionStorage 로 한 번만 넘긴다.
 * 값 검증은 받는 쪽(situation)이 맡는다.
 */

/** 홈을 거치지 않고 다른 경로로 들어오는 경우의 안전장치. 오래 지난 값은 적용하지 않는다. */
const MAX_AGE_MS = 30 * 60 * 1000;

export interface EntryPreset {
  /** 값을 맡긴다(브라우저 전용). 저장소가 막혀 있으면 미리 선택 없이 진행한다. */
  write(value: string, now?: number): void;
  /** 맡긴 값을 버린다. 홈으로 돌아왔다면 바로가기를 취소한 것으로 본다. */
  clear(): void;
  /** 맡긴 값을 꺼내고 지운다. 없거나 만료 · 손상이면 null. */
  take(now?: number): string | null;
}

/**
 * @param storageKey sessionStorage 키(`STORAGE_KEYS` 원본).
 * @param field 저장 객체에서 값을 담는 필드 이름(`{ [field]: value, at }`).
 */
export function createEntryPreset(storageKey: string, field: string): EntryPreset {
  return {
    write(value, now = Date.now()) {
      safeStorage.writeJson("sessionStorage", storageKey, { [field]: value, at: now });
    },
    clear() {
      safeStorage.remove("sessionStorage", storageKey);
    },
    take(now = Date.now()) {
      const raw = safeStorage.read("sessionStorage", storageKey);
      if (!raw || !safeStorage.remove("sessionStorage", storageKey)) return null;
      try {
        const parsed: unknown = JSON.parse(raw);
        if (typeof parsed !== "object" || parsed === null) return null;
        const value = (parsed as Record<string, unknown>)[field];
        const at = (parsed as { at?: unknown }).at;
        if (typeof value !== "string" || typeof at !== "number" || now - at > MAX_AGE_MS) return null;
        return value;
      } catch {
        return null;
      }
    },
  };
}
