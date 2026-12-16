import type { StepDirection } from "./step-stage";
import styles from "./css/StepStage.module.css";

/**
 * 단계 이동(F)에서 "지금 내용이 위로 젖혀지며 사라짐"을 그리는 복사본 (2026-12-12 사용자: 겹쳐서 동시에).
 *
 * 단계마다 화면이 통째로 바뀌어 앞 내용은 React 가 바로 지운다 → 지워지기 직전(레이아웃 효과 정리)에
 * 앞 내용을 복사해 두었다가, 같은 커밋에서 새 단계 내용이 그려질 때 본문 칸 위에 0.42초 겹쳐 띄우고 지운다.
 * 복사본은 그림일 뿐이다: 읽기 프로그램 · 누르기 · 포커스에서 빠지고(aria-hidden · inert), id 는 지워 중복을 막는다.
 */

interface PendingGhost {
  /** 복사한 단계 화면(같은 화면이 다시 그려지는 StrictMode 재실행에서는 띄우지 않는다). */
  owner: object;
  node: HTMLElement;
  /** 본문 스크롤 칸(main) 자리 — 복사본은 이 안에서만 보인다(헤더 · 하단 버튼을 덮지 않음). */
  clip: DOMRect;
  /** 앞 내용 자리. */
  at: DOMRect;
  /** 안쪽 스크롤 칸(시간 휠 등) 위치 — 복사본에도 같게 맞춘다. */
  scrolls: Array<[index: number, top: number]>;
}

/** 시안 F: transform 420ms · opacity 300ms → 끝나면 지움(조금 여유). */
const GHOST_LIFETIME_MS = 480;

let pending: PendingGhost | null = null;

function reducedMotion(): boolean {
  return window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
}

/** 앞 단계 내용을 복사해 둔다. 같은 커밋에서 새 단계가 가져가지 않으면(로딩 등 다른 화면) 버린다. */
export function stashStepGhost(owner: object, node: HTMLElement): void {
  if (reducedMotion() || !node.isConnected) return;
  const main = node.closest("main") ?? node.parentElement;
  if (!main) return;
  const scrolls: PendingGhost["scrolls"] = [];
  node.querySelectorAll("*").forEach((el, index) => {
    if (el.scrollTop > 0) scrolls.push([index, el.scrollTop]);
  });
  const clone = node.cloneNode(true) as HTMLElement;
  clone.querySelectorAll("[id]").forEach((el) => el.removeAttribute("id"));
  const ghost: PendingGhost = {
    owner,
    node: clone,
    clip: main.getBoundingClientRect(),
    at: node.getBoundingClientRect(),
    scrolls,
  };
  pending = ghost;
  window.setTimeout(() => {
    if (pending === ghost) pending = null;
  }, 0);
}

/** 새 단계 내용이 그려질 때: 남아 있는 앞 내용 복사본을 본문 칸 위에 띄워 방향대로 사라지게 한다. */
export function playStepGhost(owner: object, direction: StepDirection): void {
  const ghost = pending;
  pending = null;
  if (!ghost || ghost.owner === owner || direction === "none" || reducedMotion()) return;

  const layer = document.createElement("div");
  layer.className = styles.ghostLayer;
  layer.setAttribute("aria-hidden", "true");
  layer.inert = true;
  Object.assign(layer.style, {
    left: `${ghost.clip.left}px`,
    top: `${ghost.clip.top}px`,
    width: `${ghost.clip.width}px`,
    height: `${ghost.clip.height}px`,
  });

  const node = ghost.node;
  node.classList.remove(styles.enterNext, styles.enterPrev);
  node.classList.add(styles.ghost, direction === "prev" ? styles.ghostDown : styles.ghostUp);
  Object.assign(node.style, {
    left: `${ghost.at.left - ghost.clip.left}px`,
    top: `${ghost.at.top - ghost.clip.top}px`,
    width: `${ghost.at.width}px`,
  });

  layer.appendChild(node);
  document.body.appendChild(layer);
  const all = node.querySelectorAll("*");
  ghost.scrolls.forEach(([index, top]) => {
    all[index]?.scrollTo({ top });
  });
  window.setTimeout(() => layer.remove(), GHOST_LIFETIME_MS);
}
