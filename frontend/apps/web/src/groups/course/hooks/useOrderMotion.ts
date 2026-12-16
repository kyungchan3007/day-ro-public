"use client";

import { useState } from "react";

import {
  diffOrder,
  nextOrderStamp,
  NO_ORDER_CHANGE,
  sameOrder,
  type OrderChange,
  type OrderStamp,
} from "../model/order-motion";

/**
 * 순서 줄 칸 모션(모션 규칙 E): 바로 전 순서와 비교해 새 칸 · 당겨진 칸을 알려 준다.
 * 처음 그릴 때(마지막 결과로 돌아올 때 포함)는 움직이지 않는다.
 */
export function useOrderStripMotion(ids: readonly string[]): OrderChange {
  const [state, setState] = useState<{ ids: readonly string[]; change: OrderChange }>(() => ({
    ids,
    change: NO_ORDER_CHANGE,
  }));
  if (!sameOrder(state.ids, ids)) {
    const next = { ids, change: diffOrder(state.ids, ids) };
    setState(next);
    return next.change;
  }
  return state.change;
}

/** 카드 순번 원 모션(모션 규칙 E · C): 도장 · 굴림 · 작아지며 사라짐. 처음 그릴 때는 움직이지 않는다. */
export function useOrderStamp(order: number | undefined): OrderStamp {
  const [state, setState] = useState<OrderStamp>(() => ({ order, shown: order, phase: "idle", key: 0 }));
  const next = nextOrderStamp(state, order);
  if (next !== state) setState(next);
  return next;
}
