import { loadKakaoMapSdk } from "./kakao-map-loader";
import { getKakaoMapAppKey } from "../model/kakao-map-resources";

/**
 * 지도 화면으로 가기 직전에 카카오 지도 SDK 를 미리 받는다 (#489).
 * 저장 목록 → 상세 앱 안 이동은 상세 레이아웃의 인라인 부트스트랩(#266)이 실행되지 않아
 * 하이드레이션 뒤에야 SDK 를 요청했다. 카드를 누르는 순간 시작해 상세 서버 렌더 대기와 겹친다.
 * 로더가 Promise 를 재사용하므로 여러 번 불러도 요청은 한 번이고, 상세 지도 훅이 같은 결과를 받는다.
 * 문서(페이지)당 한 번만 시작한다 — 카드 위 스크롤 터치마다 실패한 요청을 반복하지 않게.
 * 실패는 삼킨다 — 상세 화면 지도 훅이 한 번 더 시도한다(`loadKakaoMapSdkWithRetry`).
 */
let started = false;

export function prefetchKakaoMap(): void {
  if (started) return;
  started = true;
  loadKakaoMapSdk(getKakaoMapAppKey()).catch(() => {});
}
