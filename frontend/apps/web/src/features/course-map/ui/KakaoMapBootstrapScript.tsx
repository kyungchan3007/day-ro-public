"use client";

import { useIsClient } from "@dayro/ui/hooks";

/**
 * 카카오 지도 SDK 부트스트랩 인라인 스크립트 — 서버 HTML 에서만 그린다 (#491).
 *
 * React 는 브라우저에서 새로 만든 인라인 `<script>` 를 실행하지 않고 개발 모드 경고만 낸다.
 * 저장 목록 → 상세 앱 안 이동이 그 경우라, 그때는 그리지 않는다(앱 안 이동 미리 받기는 카드 누름이 맡는다, #490).
 * - 서버 렌더 · 하이드레이션: `useIsClient` 가 서버 값(false) → 스크립트를 그려 서버 HTML 과 일치(불일치 없음)
 * - 하이드레이션 뒤: true 로 바뀌어 태그가 빠진다 — 이미 실행된 뒤라 영향 없음(넣은 SDK 스크립트는 별도 요소로 남음)
 * - 앱 안 이동(새 마운트): 처음부터 true → 그리지 않음
 */
export function KakaoMapBootstrapScript({ html }: { html: string }) {
  const isClient = useIsClient();
  return isClient ? null : <script dangerouslySetInnerHTML={{ __html: html }} />;
}
