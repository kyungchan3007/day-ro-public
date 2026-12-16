/** 뒤로 간 뒤 주소가 안 바뀌면 전 화면이 없던 것으로 본다(ms). */
export const GO_BACK_FALLBACK_DELAY_MS = 400;

type BackWindow = Pick<Window, "history" | "location" | "setTimeout"> & {
  /** Navigation API(크롬 계열). 있으면 canGoBack 으로 바로 판단한다. */
  navigation?: { canGoBack?: boolean };
};

/**
 * 돌아가기: 바로 전 화면으로 간다. 전 화면이 없으면 fallback 으로 간다.
 * 오류 화면(error · global-error)의 "돌아가기" 버튼이 함께 쓴다(2026-12-16 사용자).
 * history.length 는 앞으로 갈 기록도 세서 "전 화면 있음"을 확신할 수 없다 →
 * canGoBack 이 있으면 그걸 쓰고, 없으면 뒤로 간 뒤 잠시 기다려 주소가 그대로면 fallback 으로 간다.
 */
export function goBack(fallback: string, win: BackWindow = window as BackWindow): void {
  const canGoBack = win.navigation?.canGoBack;
  if (canGoBack === false || (canGoBack === undefined && win.history.length <= 1)) {
    win.location.assign(fallback);
    return;
  }
  const before = win.location.href;
  win.history.back();
  win.setTimeout(() => {
    if (win.location.href === before) win.location.assign(fallback);
  }, GO_BACK_FALLBACK_DELAY_MS);
}
