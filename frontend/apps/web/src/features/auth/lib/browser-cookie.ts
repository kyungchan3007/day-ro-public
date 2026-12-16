/**
 * 브라우저 쿠키 문자열 읽기 · 지우기 (features/auth 전용, 역할분담 7단계).
 * 해지 안내 · 저장값 정리 표시 · 로그인 신호 쿠키가 같은 파싱 · 만료 코드를 따로 갖던 것을 모았다.
 * 쿠키를 다루는 곳이 auth 하나뿐이라 shared 가 아니라 슬라이스 안에 둔다(2곳 규칙 — 소비 단위 1).
 */

/** `name=value` 조각들(앞뒤 공백 제거). */
function cookieParts(cookieHeader: string): string[] {
  return cookieHeader.split(";").map((part) => part.trim());
}

/**
 * 이름이 일치하는 `name=value` 조각.
 * @param cookieHeader `document.cookie` 문자열.
 * @param name 쿠키 이름.
 * @returns 조각, 없으면 undefined.
 */
export function findCookiePart(cookieHeader: string, name: string): string | undefined {
  return cookieParts(cookieHeader).find((part) => part.startsWith(`${name}=`));
}

/**
 * 쿠키 값(인코딩 그대로).
 * @param cookieHeader `document.cookie` 문자열.
 * @param name 쿠키 이름.
 * @returns 값, 없으면 undefined.
 */
export function findCookieValue(cookieHeader: string, name: string): string | undefined {
  return findCookiePart(cookieHeader, name)?.slice(name.length + 1);
}

/**
 * 있는 쿠키 이름들. 값은 보지 않는다.
 * @param cookieHeader `document.cookie` 문자열.
 */
export function cookieNames(cookieHeader: string): Set<string> {
  return new Set(cookieParts(cookieHeader).map((part) => part.split("=")[0]));
}

/**
 * 브라우저 쿠키를 만료시킨다. 같은 이름 · 경로(· `__Host-` 는 Secure)로 만료시켜야 브라우저가 지운다.
 * @param name 쿠키 이름.
 * @param options.secure Secure 속성을 붙일지.
 */
export function expireBrowserCookie(name: string, options: { secure?: boolean } = {}): void {
  document.cookie = `${name}=; Max-Age=0; Path=/; SameSite=Lax${options.secure ? "; Secure" : ""}`;
}

/**
 * 표시 쿠키를 다시 읽을 때(탭으로 돌아옴 · 페이지 다시 보임 · 화면 보임)를 구독한다(issue #561).
 * 해지 안내 · 저장소 비우기 훅이 함께 쓴다. 네트워크 요청은 하지 않는다. 돌려준 함수로 구독을 끊는다.
 */
export function subscribeCookieRecheck(onChange: () => void): () => void {
  window.addEventListener("focus", onChange);
  window.addEventListener("pageshow", onChange);
  document.addEventListener("visibilitychange", onChange);
  return () => {
    window.removeEventListener("focus", onChange);
    window.removeEventListener("pageshow", onChange);
    document.removeEventListener("visibilitychange", onChange);
  };
}
