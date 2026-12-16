// wrangler main. OpenNext Worker 를 감싸 점검 페이지(자동 · 수동)를 보낸다 — cloudflare/fallback.mjs 참고.
// OpenNext Durable Object 클래스는 wrangler 바인딩이 없어 다시 내보내지 않는다(바인딩을 추가하면 여기서도 내보낼 것).
import offlineFrame from "../public/offline.html";

import { createFallbackWorker, renderFallbackHtml } from "./fallback.mjs";

export default createFallbackWorker({
  load: () => import("../.open-next/worker.js"),
  html: renderFallbackHtml(offlineFrame),
});
