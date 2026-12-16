/*
 * 끊김 화면 서비스 워커 (시안 30 ① · issue #544).
 * 하는 일은 하나: 화면 이동(navigate · GET) 요청이 네트워크 실패하면 미리 저장한 끊김 화면(/offline.html)을 돌려준다.
 * 폼 제출(POST — 카카오 로그인 시작 등)은 거치지 않고 브라우저가 바로 보낸다.
 * 그 밖의 요청 · 캐시는 건드리지 않는다(데이터 · 이미지 · _next 파일은 지금처럼 브라우저가 처리).
 * 끊김 화면을 바꾸면 CACHE 이름의 숫자를 올린다 — 새 워커가 새로 받고 옛 저장본을 지운다.
 * 저장본은 넘김 흔적 없는 응답으로 다시 만들어 넣는다(issue #585): 운영(Cloudflare 정적 파일)은 /offline.html 을
 * /offline 으로 넘기는데, 넘겨진 응답(redirected)을 화면 이동에 돌려주면 브라우저가 거부해 끊김 화면이 안 뜬다.
 */
const CACHE = "dayro-offline-v3";
const OFFLINE_URL = "/offline.html";

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then(async (cache) => {
        const response = await fetch(OFFLINE_URL, { cache: "reload" });
        // cache.add 처럼 실패한 응답이면 설치를 멈춘다(다음 방문 때 다시 설치).
        if (!response.ok) throw new Error(`offline page ${response.status}`);
        // 본문은 이미 풀린 값이라 압축 · 길이 헤더는 맞지 않는다 → 빼고 저장한다.
        const headers = new Headers(response.headers);
        headers.delete("content-encoding");
        headers.delete("content-length");
        const clean = new Response(await response.blob(), {
          status: response.status,
          statusText: response.statusText,
          headers,
        });
        await cache.put(OFFLINE_URL, clean);
      })
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => key.startsWith("dayro-offline-") && key !== CACHE).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  if (event.request.mode !== "navigate" || event.request.method !== "GET") return;
  event.respondWith(
    fetch(event.request).catch(async () => {
      const cached = await caches.match(OFFLINE_URL, { cacheName: CACHE });
      return cached ?? Response.error();
    }),
  );
});
