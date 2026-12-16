import { cn } from "@dayro/ui";
import { mapPinClass } from "@/groups/course";

/**
 * 카카오 오버레이에 넣을 번호 동그라미 핀 DOM (D-76 · 시안 28). 모양은 groups/course `mapPinClass` 가 owner.
 * DOM 으로 만들어 두면 순서를 바꿀 때 핀은 그대로 두고 번호만 바꿔 굴릴 수 있다.
 */
export interface MapPinElement {
  root: HTMLElement;
  dot: HTMLElement;
  order: number;
}

export function createMapPinElement(order: number, options: { drop: boolean; delayMs: number }): MapPinElement {
  const root = document.createElement("div");
  root.className = cn(mapPinClass.pin, options.drop && mapPinClass.drop);
  root.style.setProperty("--pin-delay", `${options.delayMs}ms`);
  const dot = document.createElement("div");
  dot.className = mapPinClass.dot;
  root.append(dot);
  const pin = { root, dot, order };
  setPinNumber(pin, order, null);
  return pin;
}

/** 번호 바꾸기: 새 숫자 칸으로 갈아 끼워 굴림을 다시 건다(roll 없으면 그대로 그림). */
export function setPinNumber(pin: MapPinElement, order: number, roll: "up" | "down" | null): void {
  const number = document.createElement("span");
  number.className = cn(
    mapPinClass.number,
    roll === "up" && mapPinClass.rollUp,
    roll === "down" && mapPinClass.rollDown,
  );
  number.textContent = String(order);
  pin.dot.dataset.first = String(order === 1);
  pin.dot.replaceChildren(number);
  pin.order = order;
}
