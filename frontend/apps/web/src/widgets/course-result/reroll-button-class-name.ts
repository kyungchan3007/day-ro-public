/**
 * 결과 화면 머리 "다른 코스 보기"(시안 13): 높이 36px · 좌우 12px · 모서리 10px · 1.5px 먹색 테두리 · 흰 바탕 · 13px 700 먹색 · 아이콘 사이 4px.
 * 공용 Button 은 알약 모서리 · 높이가 고정이라 클래스가 겹치지 않게 따로 둔다. 소진 상태는 흐리게 보이되 눌러 안내를 받는다.
 */
export const rerollOutlineClassName =
  [
    "inline-flex h-9 shrink-0 select-none items-center",
    "gap-1 rounded-md border-[1.5px] border-text-strong bg-surface px-3",
    "text-label font-bold text-text-strong transition-colors hover:bg-surface-subtle",
    "active:bg-border disabled:pointer-events-none disabled:opacity-40 aria-disabled:opacity-40 focus-ring",
  ].join(" ");
