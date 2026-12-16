import type { CSSProperties, ElementType, ReactNode, Ref } from "react";

import { cn } from "@dayro/ui";

import styles from "./css/Motion.module.css";

export interface RevealProps {
  children: ReactNode;
  /** 감쌀 요소. 목록이면 "ul" · "ol". 기본 "div". */
  as?: ElementType;
  /**
   * 언제 펴질지. 기본 "mount"(그려질 때 하나씩).
   * "scroll": 스크롤해서 화면에 들어올 때 펴진다(스크롤 연동 미지원 브라우저는 mount 와 같음) — 홈 목적 카드(D-43).
   */
  trigger?: "mount" | "scroll";
  className?: string;
  /** 감싼 요소 ref(예: 찜한 코스 목록이 지워지는 카드 높이를 잼). */
  ref?: Ref<HTMLElement>;
  /** 읽기 프로그램 이름(목록 이름 등). */
  "aria-label"?: string;
}

/**
 * 젖힘 등장 (D-14 · D-15): 직계 자식이 -14° 젖혀진 채 18px 아래에서 펴지며 70ms 간격으로 하나씩.
 * 카드 · 단계 내용 묶음에 쓴다. 본문 글은 감싸지 않는다(D-16 본문 고정).
 */
export function Reveal({ children, as: Tag = "div", trigger = "mount", className, ref, "aria-label": ariaLabel }: RevealProps) {
  return (
    <Tag ref={ref} aria-label={ariaLabel} className={cn(styles.reveal, trigger === "scroll" && styles.revealScroll, className)}>
      {children}
    </Tag>
  );
}

export interface LineRevealProps {
  children: ReactNode;
  className?: string;
  /** 몇 번째 줄인지(0부터). 줄마다 70ms 늦게 올라온다(D-16 "줄마다"). */
  order?: number;
  /**
   * 언제 올라올지. 기본 "mount"(그려질 때).
   * "scroll": 스크롤해서 화면에 들어올 때(스크롤 연동 미지원 브라우저는 mount 와 같음) — 홈 "어떤 만남인가요?".
   */
  trigger?: "mount" | "scroll";
}

/** 큰 제목 줄 가림 등장 (D-16). 제목 요소(h1 등) 안에 줄 하나씩 넣는다. */
export function LineReveal({ children, className, order = 0, trigger = "mount" }: LineRevealProps) {
  return (
    <span
      className={cn(styles.lineMask, trigger === "scroll" && styles.lineScroll, className)}
      style={order ? ({ "--line-order": order } as CSSProperties) : undefined}
    >
      <span className={styles.lineInner}>{children}</span>
    </span>
  );
}

/**
 * 큰 제목 글자를 "\n" 마다 한 줄씩 줄 가림으로 올린다(모션 규칙 B, 로그인 · 나이 확인 · 해지 안내 제목, #528).
 * 줄 끝에 띄어쓰기를 남겨 읽기 프로그램 · 복사 시 줄 사이 단어가 붙지 않게 한다.
 */
export function LineRevealText({ text }: { text: string }) {
  const lines = text.split("\n");
  return lines.map((line, order) => (
    <LineReveal key={order} order={order}>
      {order < lines.length - 1 ? `${line} ` : line}
    </LineReveal>
  ));
}

/** 강조 단어 보라 채움 600ms (D-16). 제목 안 강조 단어 하나에만. */
export function FillText({ children, className }: Pick<LineRevealProps, "children" | "className">) {
  return <span className={cn(styles.fill, className)}>{children}</span>;
}

