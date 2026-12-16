/**
 * web 토큰 목록 (L2 앱 공통 + 라우트 묶음 · 슬라이스, issue #227 · #381).
 * 값의 원본은 `app/globals.css` · `groups/<묶음>/tokens.css` · `<slice>/css/tokens.css` 이고, 범용 토큰 목록은 `@dayro/ui/tokens` 가 따로 가진다.
 * 이 파일은 web 소유 목록(`WEB_*`)과, 스토리북 Foundations 문서가 쓰는 합친 목록(범용 + web)을 내보낸다.
 * 토큰을 추가 · 삭제하면 web 목록도 함께 고친다 — `tooling/ui-guard` 가 토큰 원본과 맞는지 검사한다.
 */
import * as base from "@dayro/ui/tokens";
import type { TokenEntry, TokenGroup } from "@dayro/ui/tokens";

export type { TokenEntry, TokenGroup };

export const WEB_COLOR_GROUPS: TokenGroup[] = [
  {
    title: "Brand",
    tokens: [
      { name: "--color-primary-gradient-end", usage: "브랜드 그라데이션 끝색" },
      { name: "--color-primary-cue-tail", usage: "가리킴 화살표 꼬리 그라데이션 시작" },
      { name: "--color-heart", usage: "하단 저장 알림 하트(시안 G)" },
    ],
  },
  {
    title: "Text",
    tokens: [
      { name: "--color-text-subtle", usage: "시작 · 온보딩 설명" },
    ],
  },
  {
    title: "Surface & Border",
    tokens: [
      { name: "--color-surface-muted", usage: "온보딩 그림 카드 바탕" },
      { name: "--color-surface-chip", usage: "회색 보조 버튼" },
      { name: "--color-frame", usage: "앱 좌우 여백" },
      { name: "--color-border-soft", usage: "그림 카드 안 흰 카드 테두리" },
      { name: "--color-indicator-idle", usage: "진행 점(현재 아님)" },
      { name: "--color-action-off", usage: "하단 보라 버튼 꺼짐 바탕(수정완료)" },
      { name: "--color-on-action-off", usage: "하단 보라 버튼 꺼짐 글자" },
    ],
  },
  {
    title: "Transport",
    tokens: [
      { name: "--color-transport-start", usage: "출발" },
      { name: "--color-transport-walk", usage: "도보" },
      { name: "--color-transport-subway", usage: "지하철" },
      { name: "--color-transport-subway-alt", usage: "지하철(보조)" },
      { name: "--color-transport-bus", usage: "버스" },
      { name: "--color-transport-car", usage: "자동차" },
      { name: "--color-transport-arrive", usage: "도착" },
    ],
  },
  {
    title: "Home photo",
    tokens: [
      { name: "--color-photo-empty", usage: "홈 동네 카드: 사진 받기 전 바탕" },
      { name: "--color-photo-shade", usage: "홈 동네 카드: 글자 받침 그림자" },
      { name: "--color-on-photo", usage: "홈 동네 카드: 사진 위 글자" },
      { name: "--color-on-photo-muted", usage: "홈 동네 카드: 동 · 구" },
      { name: "--color-photo-sheen", usage: "홈 로딩 빛 가운데" },
      { name: "--color-photo-sheen-soft", usage: "홈 로딩 빛 가장자리" },
      { name: "--color-notice", usage: "홈 \"동네를 불러오고 있어요\" 바탕" },
      { name: "--color-dot", usage: "홈 커버플로우 세로 점" },
      { name: "--color-bar-glass", usage: "홈 하단 바 바탕" },
    ],
  },
];

export const WEB_TYPE_SCALE: (TokenEntry & { utility: string })[] = [
  { name: "--text-hero", utility: "text-hero", usage: "홈 제목 · 동네 이름" },
  { name: "--text-chosung", utility: "text-chosung", usage: "만드는 중 초성퀴즈 초성" },
];

export const WEB_RADIUS_SCALE: (TokenEntry & { utility: string })[] = [
  { name: "--radius-tile", utility: "rounded-tile", usage: "온보딩 장소 카드" },
];

export const WEB_SHADOW_SCALE: (TokenEntry & { utility: string })[] = [
  { name: "--shadow-card", utility: "shadow-card", usage: "장소 카드" },
  { name: "--shadow-card-active", utility: "shadow-card-active", usage: "끌어 옮기는 카드" },
  { name: "--shadow-badge", utility: "shadow-badge", usage: "번호 뱃지" },
  { name: "--shadow-marker", utility: "shadow-marker", usage: "지도 마커" },
  { name: "--shadow-brand", utility: "shadow-brand", usage: "브랜드 그라데이션 강조 칸" },
  { name: "--shadow-photo-sheen", utility: "shadow-photo-sheen", usage: "홈 로딩 카드 윤곽" },
  { name: "--shadow-bar", utility: "shadow-bar", usage: "홈 하단 바 위 그림자" },
  { name: "--shadow-pin", utility: "shadow-pin", usage: "지도 번호 동그라미 핀 그림자" },
  { name: "--shadow-focus-ring", utility: "shadow-focus-ring", usage: "고른 · 누른 칸 보라 띠(여러 라우터)" },
  { name: "--shadow-cta-primary", utility: "shadow-cta-primary", usage: "보라 버튼 그림자(여러 라우터)" },
];

export const WEB_MOTION_TOKENS: TokenEntry[] = [
  { name: "--duration-slide", usage: "온보딩 장 넘김" },
  { name: "--ease-slide", usage: "온보딩 장 넘김" },
  { name: "--duration-tap", usage: "개편 모션 빠름 140ms: 눌림 · 색" },
  { name: "--duration-stamp", usage: "개편 모션 보통 240ms: 도장 · 시트 닫기" },
  { name: "--duration-hop", usage: "고른 3D 아이콘 한 번 뜀 460ms" },
  { name: "--duration-step", usage: "개편 모션 느림 420ms: 진행 막대 · 단계 이동" },
  { name: "--duration-count", usage: "숫자 카운트업 · 굴림 700ms" },
  { name: "--duration-fill", usage: "강조 단어 보라 채움 600ms" },
  { name: "--delay-cascade", usage: "하나씩 등장 간격 70ms" },
  { name: "--duration-release", usage: "고른 표시 빠짐 160ms" },
  { name: "--duration-spin", usage: "로딩 스피너 한 바퀴 800ms" },
  { name: "--duration-sheet-open", usage: "시트 열기 360ms" },
  { name: "--ease-out-soft", usage: "감속: 들어올 때" },
  { name: "--ease-bounce", usage: "튕김: 고른 순간만" },
  { name: "--ease-in-soft", usage: "가속: 사라질 때" },
  { name: "--duration-sheen", usage: "홈 로딩 빛 한 번 1.8초" },
  { name: "--duration-sheen-fade", usage: "홈 로딩 빛 · 안내 나타남 0.35초" },
  { name: "--duration-float", usage: "홈 안내 지도핀 둥실 1.6초" },
  { name: "--duration-cue-pop", usage: "가리킴 화살표 톡 튀어나옴 280ms" },
  { name: "--duration-cue-nudge", usage: "가리킴 화살표 콕 한 번 640ms" },
  { name: "--duration-cue-glow", usage: "가리킨 글자 바탕 깜빡 한 번 600ms" },
  { name: "--delay-cue-pop", usage: "가리킴 화살표 나오기까지 200ms" },
  { name: "--delay-cue-glow", usage: "바탕 깜빡 시작 440ms" },
  { name: "--delay-cue-nudge", usage: "콕콕 시작 480ms" },
  { name: "--delay-cue-out", usage: "가리킴 화살표 사라지기 시작 2400ms" },
  { name: "--duration-toast", usage: "하단 알림 올라와 머문 뒤 사라짐 2400ms(시안 G)" },
  { name: "--delay-toast", usage: "하단 알림 시작 지연 200ms(시트 내려간 뒤)" },
  { name: "--delay-toast-heart", usage: "하단 알림 하트 튐 시작 260ms" },
];

export const WEB_LAYOUT_TOKENS: (TokenEntry & { utility: string })[] = [
  { name: "--container-app", utility: "max-w-app", usage: "앱 컬럼 폭 (넓은 화면에서 멈추는 폭)" },
];

/** 같은 제목 묶음은 하나로 합친다(범용 먼저, web 뒤). */
function mergeGroups(first: TokenGroup[], second: TokenGroup[]): TokenGroup[] {
  const merged = first.map((group) => ({ title: group.title, tokens: [...group.tokens] }));
  for (const group of second) {
    const same = merged.find((item) => item.title === group.title);
    if (same) same.tokens.push(...group.tokens);
    else merged.push({ title: group.title, tokens: [...group.tokens] });
  }
  return merged;
}

/* ── 스토리북 Foundations 문서용: 범용 + web ── */
export const COLOR_GROUPS = mergeGroups(base.COLOR_GROUPS, WEB_COLOR_GROUPS);
export const PALETTE_RAMPS = base.PALETTE_RAMPS;
export const FONT_TOKENS = base.FONT_TOKENS;
export const TYPE_SCALE = [...base.TYPE_SCALE, ...WEB_TYPE_SCALE];
export const RADIUS_SCALE = [...base.RADIUS_SCALE, ...WEB_RADIUS_SCALE];
export const SHADOW_SCALE = [...base.SHADOW_SCALE, ...WEB_SHADOW_SCALE];
export const MOTION_TOKENS = [...base.MOTION_TOKENS, ...WEB_MOTION_TOKENS];
export const LAYOUT_TOKENS = [...WEB_LAYOUT_TOKENS]; // web 만 레이아웃 토큰을 가진다(범용 없음).
export const LAYER_TOKENS = base.LAYER_TOKENS;

/** web 이 소유한 토큰 이름(globals.css 정의분과 같아야 한다). */
export function webCatalogTokenNames(): string[] {
  return [
    ...WEB_COLOR_GROUPS.flatMap((group) => group.tokens.map((token) => token.name)),
    ...WEB_TYPE_SCALE.map((token) => token.name),
    ...WEB_RADIUS_SCALE.map((token) => token.name),
    ...WEB_SHADOW_SCALE.map((token) => token.name),
    ...WEB_MOTION_TOKENS.map((token) => token.name),
    ...WEB_LAYOUT_TOKENS.map((token) => token.name),
  ];
}
