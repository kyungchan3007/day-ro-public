import type { FormEvent } from "react";

/**
 * 숫자가 하나도 없는 입력(글자 · 기호 한 타)은 입력 단계에서 막는다(생년월일 칸 `onBeforeInput`).
 * `maxLength` 는 두지 않는다 — 브라우저가 앞에서부터 잘라 "칠월07" 붙여넣기가 "칠월" 만 남아 비게 된다. 자르기는 숫자만 남긴 뒤 훅이 한다.
 * 숫자가 섞인 묶음(자동 채우기 등)은 들여보내 값이 바뀐 뒤 숫자만 남긴다. 조합 중인 한글도 값이 바뀐 뒤 거른다.
 */
export function blockNonDigit(event: FormEvent<HTMLInputElement>) {
  const native = event.nativeEvent as InputEvent;
  if (native.isComposing || native.inputType === "insertCompositionText") return;
  if (typeof native.data === "string" && native.data.length > 0 && !/[0-9]/.test(native.data)) event.preventDefault();
}
