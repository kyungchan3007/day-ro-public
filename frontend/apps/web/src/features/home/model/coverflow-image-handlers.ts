/** 커버플로우 사진 img 하나에 붙이는 값. */
export interface CoverflowImageHandlers {
  ref: (img: HTMLImageElement | null) => void;
  onLoad: () => void;
  onError: () => void;
}

/**
 * 사진 번호마다 img 연결값(ref · onLoad · onError)을 한 번만 만들어 다시 준다.
 * 렌더마다 새 ref 콜백이면 React 가 커밋마다 ref 를 다시 붙여 settle(setState)이 되풀이되고,
 * 개발 모드 Suspense 하이드레이션에서는 끝나지 않는 렌더(Maximum update depth)가 된다(2026-12-16 재현).
 * - ref: 하이드레이션 전에 이미 받은 사진(`complete`)도 센다
 * - onError: 못 받은 사진은 흐린 미리보기로 두고 센다(막기를 푼다)
 * - 같은 번호는 한 번만 settle 한다 — 같은 번호 업데이트가 상태 큐에 쌓이지 않게
 */
export function createImageHandlers(settle: (index: number) => void): (index: number) => CoverflowImageHandlers {
  const cache = new Map<number, CoverflowImageHandlers>();
  const counted = new Set<number>();
  const count = (index: number) => {
    if (counted.has(index)) return;
    counted.add(index);
    settle(index);
  };
  return (index) => {
    let handlers = cache.get(index);
    if (!handlers) {
      handlers = {
        ref: (img) => {
          if (img?.complete) count(index);
        },
        onLoad: () => count(index),
        onError: () => count(index),
      };
      cache.set(index, handlers);
    }
    return handlers;
  };
}
