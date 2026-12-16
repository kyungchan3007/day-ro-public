/**
 * 점검 페이지 (SDD: .agents/intent/sdd/2026-12-16-worker-fallback-page.md). 두 경우에 보낸다.
 * - 자동: Next(OpenNext) Worker 가 시작 · 요청 처리 중 예외를 내면 Cloudflare 오류 화면(1101) 대신
 * - 수동: Cloudflare 대시보드 런타임 변수 MAINTENANCE_MODE=on 이면 모든 요청에(지우면 원래대로)
 * 외부 자산 없이 혼자 그려진다(틀인 offline.html 이 로고를 data URI 로 담고 있음).
 */

export const FALLBACK_TITLE = "서비스 점검중입니다.";
/** 사용자 지정 문구(2026-12-16). 줄은 정한 위치에서만 바꾼다. */
export const FALLBACK_LINES = ["불편을 드려 죄송합니다", "빠른시일내에 찾아뵙도록 하겠습니다."];

/** 대시보드 런타임 변수 이름 · 켜는 값. */
export const MAINTENANCE_ENV = "MAINTENANCE_MODE";
export const MAINTENANCE_ON = "on";

/**
 * 점검 페이지 HTML. 끊김 화면(public/offline.html)을 틀로 쓴다 — 로고 · 카드 · 색 · 크기는 그 파일이 단일 원본
 * (오류 화면 StatusScreen 과 같은 "로고 + 흰 카드" 모양, 2026-12-16 사용자).
 * 바꾸는 것: 제목(title · h1) · 안내 두 줄 추가 · 다시 시도 버튼 뺌(점검 중엔 다시 시도해도 같은 화면).
 * 틀이 바뀌어 자리를 못 찾으면 틀 없는 최소 페이지로 대신한다
 * (모듈 시작 때 예외를 내면 감싸개까지 함께 죽으므로 절대 던지지 않는다).
 */
export function renderFallbackHtml(frame) {
  const lines = FALLBACK_LINES.map((line) => `<span>${line}</span>`).join("");
  const replaced = replaceEach(frame ?? "", [
    [/<title>[^<]*<\/title>/, `<title>서비스 점검 중 | 데이로</title>`],
    [/(<h1 id="status-title">)[^<]*(<\/h1>)/, `$1${FALLBACK_TITLE}$2\n    <p class="lines">${lines}</p>`],
    [/\s*<a class="action"[^>]*>[^<]*<\/a>/, ""],
  ]);
  return replaced ?? minimalHtml();
}

/** 각 패턴이 정확히 한 번씩 맞을 때만 바꾼 결과, 아니면 undefined. */
function replaceEach(source, pairs) {
  let out = source;
  for (const [pattern, replacement] of pairs) {
    const global = new RegExp(pattern.source, "g");
    if ((out.match(global) ?? []).length !== 1) return undefined;
    out = out.replace(pattern, replacement);
  }
  return out;
}

function minimalHtml() {
  const lines = FALLBACK_LINES.join("<br>");
  return `<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>서비스 점검 중 | 데이로</title>
</head>
<body style="margin:0;font-family:-apple-system,'Apple SD Gothic Neo','Noto Sans KR',sans-serif;text-align:center;padding:120px 24px;color:#171717;word-break:keep-all">
<h1 style="font-size:26px">${FALLBACK_TITLE}</h1>
<p style="color:#737373;line-height:1.6">${lines}</p>
</body>
</html>
`;
}

/** 대체 응답: 503 · 캐시 안 함 · 잠시 뒤 다시. */
export function fallbackResponse(html) {
  return new Response(html, {
    status: 503,
    headers: {
      "content-type": "text/html; charset=utf-8",
      "cache-control": "no-store",
      "retry-after": "300",
      "x-robots-tag": "noindex",
    },
  });
}

/** 수동 점검 스위치. 값은 앞뒤 공백 · 대소문자 무시. */
export function isMaintenanceOn(env) {
  const value = env?.[MAINTENANCE_ENV];
  return typeof value === "string" && value.trim().toLowerCase() === MAINTENANCE_ON;
}

/**
 * load: 실제 Worker 모듈을 돌려주는 함수(import()). 늦게 불러야 모듈 시작 때 예외도 잡힌다.
 * 로드가 실패하면 기억하지 않고 다음 요청에서 load() 를 다시 부른다. 다만 실제 번들(esbuild)은 같은 isolate 안에서
 * 실패한 모듈 초기화를 다시 하지 않고 같은 예외를 돌려주므로, 복구는 새 isolate(재배포 · Cloudflare 재시작)에서 된다.
 * 요청 처리 중 예외는 모듈을 그대로 둔다.
 */
export function createFallbackWorker({ load, html, log = console.error }) {
  let loaded;
  return {
    async fetch(request, env, ctx) {
      if (isMaintenanceOn(env)) return fallbackResponse(html);
      try {
        if (!loaded) {
          const pending = load();
          loaded = pending;
          pending.catch(() => {
            if (loaded === pending) loaded = undefined;
          });
        }
        const worker = (await loaded).default;
        return await worker.fetch(request, env, ctx);
      } catch (error) {
        log("[worker-fallback]", request.method, new URL(request.url).pathname, error);
        return fallbackResponse(html);
      }
    },
  };
}
