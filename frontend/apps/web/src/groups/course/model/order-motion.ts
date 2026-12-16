/**
 * 순서 고르기 모션 계산 (모션 규칙 E) — 순수 함수. 화면 상태는 hooks 가 감싼다.
 */

/** 순서 줄 바뀜: 새로 들어온 칸(아이콘 톡 · 앞 칸에서 선 그리기) · 앞으로 당겨진 칸(240ms 감속). */
export interface OrderChange {
  added: ReadonlySet<string>;
  pulled: ReadonlySet<string>;
}

export const NO_ORDER_CHANGE: OrderChange = { added: new Set(), pulled: new Set() };

export function diffOrder(prev: readonly string[], next: readonly string[]): OrderChange {
  const before = new Map(prev.map((id, index) => [id, index]));
  const added = new Set<string>();
  const pulled = new Set<string>();
  next.forEach((id, index) => {
    const was = before.get(id);
    if (was === undefined) added.add(id);
    else if (index < was) pulled.add(id);
  });
  return { added, pulled };
}

export function sameOrder(a: readonly string[], b: readonly string[]): boolean {
  return a.length === b.length && a.every((id, index) => id === b[index]);
}

/**
 * 카드 순번 원: 고르면 도장(in) · 앞 카드가 빠져 번호가 바뀌면 굴림(roll) · 해제하면 작아지며 사라짐(out).
 * `shown` 은 지금 원 안에 그릴 번호(사라지는 동안엔 마지막 번호).
 */
export type StampPhase = "idle" | "in" | "roll" | "out";

export interface OrderStamp {
  order: number | undefined;
  shown: number | undefined;
  phase: StampPhase;
  /** 바뀔 때마다 달라짐 → 애니메이션을 다시 걸 key. */
  key: number;
}

export function nextOrderStamp(state: OrderStamp, order: number | undefined): OrderStamp {
  if (order === state.order) return state;
  const key = state.key + 1;
  if (order === undefined) return { order, shown: state.shown, phase: "out", key };
  if (state.order === undefined) return { order, shown: order, phase: "in", key };
  return { order, shown: order, phase: "roll", key };
}

export interface OrderSlotItem {
  id: string;
}

export interface OrderSlot<T extends OrderSlotItem> {
  index: number;
  item: T | undefined;
  /** 다음 칸으로 가는 선 — 없으면(마지막 칸) undefined. */
  link: { done: boolean; draw: boolean; key: string } | undefined;
  /** 칸 내용 key — 자리가 바뀌면 당겨짐 애니메이션이 다시 걸린다. */
  contentKey: string;
  added: boolean;
  pulled: boolean;
}

/** 순서 줄 `max` 칸 그리기 값: 고른 칸 · 빈 칸, 칸 사이 선(둘 다 고른 칸이면 실선, 새로 이어지면 그리기). */
export function orderSlots<T extends OrderSlotItem>(
  items: readonly T[],
  max: number,
  change: OrderChange,
): OrderSlot<T>[] {
  return Array.from({ length: max }, (_, index) => {
    const item = items[index];
    const next = items[index + 1];
    return {
      index,
      item,
      link:
        index < max - 1
          ? {
              done: item !== undefined && next !== undefined,
              draw: next !== undefined && change.added.has(next.id),
              key: `link-${next?.id ?? index}`,
            }
          : undefined,
      contentKey: item ? `${item.id}@${index}` : `empty-${index}`,
      added: item !== undefined && change.added.has(item.id),
      pulled: item !== undefined && change.pulled.has(item.id),
    };
  });
}
