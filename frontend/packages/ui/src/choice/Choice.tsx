import type { InputHTMLAttributes, ReactNode, Ref } from "react";

import { CheckIcon } from "../icon";
import { cn } from "../lib";

export type ChoiceType = "checkbox" | "radio";

const markBase =
  "flex size-[22px] shrink-0 items-center justify-center border-2 border-border-strong bg-surface transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-primary/40";
const MARK_CLASS: Record<ChoiceType, string> = {
  checkbox: cn(markBase, "rounded-md text-transparent peer-checked:border-primary peer-checked:bg-primary peer-checked:text-on-primary"),
  radio: cn(
    markBase,
    "rounded-full peer-checked:border-primary peer-checked:bg-primary peer-checked:[box-shadow:inset_0_0_0_4px_var(--color-surface)]",
  ),
};

/**
 * choice-mark : 체크 · 라디오 표시(22px, 테두리 2px, 고르면 보라 채움, 키보드 포커스 링).
 * 바로 앞 형제가 `peer` 클래스를 가진 실제 input 이어야 한다(`Choice` 가 이 구성을 만든다).
 */
export function ChoiceMark({ type = "checkbox" }: { type?: ChoiceType }) {
  return (
    <span aria-hidden="true" className={MARK_CLASS[type]}>
      {type === "checkbox" ? <CheckIcon size={14} /> : null}
    </span>
  );
}

export interface ChoiceProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "className" | "children"> {
  /** 복수 선택(checkbox, 기본) · 단일 선택(radio). */
  type?: ChoiceType;
  /** 표시 옆 글자. 크기 · 굵기 · 색은 쓰는 곳이 정한다. */
  children: ReactNode;
  /**
   * 한 줄(label) 배치 — 간격 · 최소 높이 · 구분선 등. 쓰는 곳마다 목록 배치가 달라 공통은 줄 구조만 정한다.
   * 기본 구조: `relative flex cursor-pointer items-center` — cn 은 단순 이어 붙이기라 정렬 · 표시 방식은 덮어쓰지 않는다(간격 · 높이 · 여백 · 구분선만).
   */
  className?: string;
  /** 실제 input 참조(제어하지 않는 폼에서 값을 읽을 때). */
  ref?: Ref<HTMLInputElement>;
}

/**
 * choice : 체크박스 · 라디오 한 줄 (공용 UI primitive, 역할분담 9단계).
 * 실제 input 은 숨기고(peer · sr-only) 같은 모양의 표시를 그려, 네이티브 체크 상태 · 키보드 조작 · 폼 전송을 그대로 쓴다.
 * 줄(label)은 `relative` — 숨긴 input(absolute)이 이 줄 안에 머물러야 한다. 없으면 스크롤 영역 밖(문서 기준)에 놓여
 * 문서 높이가 늘고(아래 빈 화면), 누를 때 포커스가 그 위치로 문서 전체를 스크롤한다(베타 설문 버그, 2026-11-18).
 * 가입 동의 · 탈퇴 사유 · 베타 설문이 따로 그리던 표시를 하나로 맞췄다(시안 승인 2026-11-18: 테두리 2px · 목록 배치는 쓰는 곳).
 */
export function Choice({ type = "checkbox", children, className, ref, ...input }: ChoiceProps) {
  return (
    <label className={cn("relative flex cursor-pointer items-center", className)}>
      <input {...input} ref={ref} type={type} className="peer sr-only" />
      <ChoiceMark type={type} />
      {children}
    </label>
  );
}
