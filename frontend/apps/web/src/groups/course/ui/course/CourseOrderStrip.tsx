"use client";

import type { CSSProperties, ReactNode } from "react";

import { cn } from "@dayro/ui";
import { Icon3d, type Icon3dName } from "@/shared/ui/icon3d";

import { useOrderStripMotion } from "../../hooks/useOrderMotion";
import { orderSlots } from "../../model/order-motion";
import styles from "./css/CourseOrderStrip.module.css";

export interface CourseOrderStripItem {
  /** 칸 식별자. */
  id: string;
  /** 표시 이름(두 줄까지). */
  name: string;
  /** 장소 종류 3D 아이콘(D-11). */
  icon: Icon3dName;
}

export interface CourseOrderStripProps {
  /** 고른 항목(고른 순서대로). 앞 칸부터 채운다. */
  items: readonly CourseOrderStripItem[];
  /** 전체 칸 수(최대 고를 수). summary 는 쓰지 않는다(장소 수만큼). */
  max?: number;
  /**
   * 모양. 기본 "pick"(코스 결과 고르기: 빈 칸 · 번호 · 점선, 시안 13 `.crs3`).
   * "summary": 저장할 코스 줄(시안 15 `.crs4`) — 장소 수만큼 칸 · 32px 원 · 회색 이름 · 실선, 빈 칸 · 번호 없음.
   * 열릴 때 아이콘이 하나씩 톡(70ms 간격) · 선 그리기(모션 규칙 E).
   */
  variant?: "pick" | "summary";
  /** 줄 아래 안내 문구(시안 13 "다시 탭하면 선택이 해제돼요" 자리). */
  hint?: ReactNode;
  /** 빈 칸 문구. 기본 "비어 있음". */
  emptyLabel?: string;
  /** 접근성 이름. 기본 "선택한 방문 순서". */
  ariaLabel?: string;
  className?: string;
}

/**
 * 방문 순서 줄 (D-53, 시안 13 `.crs3`): 같은 폭 `max` 칸. 고른 칸은 종류 3D 아이콘 + 이름, 빈 칸은 점선 원 + 번호 + "비어 있음".
 * 칸 사이는 연회색 선(고른 칸끼리 실선 · 그 밖 점선), 줄에 보라 없음 — 순서는 칸 위치로 보인다.
 * 모션(규칙 E): 새 칸 아이콘 톡(240ms 튕김) · 앞 칸에서 선 그리기(240ms) · 해제하면 뒤 칸 당겨짐(240ms 감속).
 */
export function CourseOrderStrip({
  items,
  max = items.length,
  variant = "pick",
  hint,
  emptyLabel = "비어 있음",
  ariaLabel = "선택한 방문 순서",
  className,
}: CourseOrderStripProps) {
  const change = useOrderStripMotion(items.map((item) => item.id));
  const summary = variant === "summary";
  const slotCount = summary ? items.length : max;
  const slots = orderSlots(items, slotCount, change);

  return (
    <section
      aria-label={ariaLabel}
      className={cn(
        styles.panel,
        summary && styles.summary,
        summary && slotCount === 1 && styles.single,
        summary && slotCount >= 5 && styles.dense,
        className,
      )}
    >
      <ol className={styles.slots} style={{ "--slot-count": slotCount } as CSSProperties}>
        {slots.map((slot) => (
          <li key={slot.index} className={styles.slot} style={{ "--slot-index": slot.index } as CSSProperties}>
            {slot.link ? (
              <span
                key={slot.link.key}
                aria-hidden="true"
                className={cn(styles.link, slot.link.done && styles.linkDone, slot.link.draw && styles.linkDraw)}
              />
            ) : null}
            <span key={slot.contentKey} className={cn(styles.content, slot.pulled && styles.pull)}>
              {slot.item ? (
                <>
                  <span aria-hidden="true" className={cn(styles.circle, styles.filled)}>
                    <span className={cn(styles.icon, slot.added && styles.pop)}>
                      <Icon3d name={slot.item.icon} size={22} />
                    </span>
                  </span>
                  <span className={styles.name}>
                    <span className="sr-only">{slot.index + 1}번째 </span>
                    {slot.item.name}
                  </span>
                </>
              ) : (
                <>
                  <span aria-hidden="true" className={cn(styles.circle, styles.empty)}>
                    {slot.index + 1}
                  </span>
                  <span className={cn(styles.name, styles.nameEmpty)}>
                    <span className="sr-only">{slot.index + 1}번째 </span>
                    {emptyLabel}
                  </span>
                </>
              )}
            </span>
          </li>
        ))}
      </ol>
      {hint ? (
        <p className={styles.hint} aria-live="polite">
          {hint}
        </p>
      ) : null}
    </section>
  );
}
