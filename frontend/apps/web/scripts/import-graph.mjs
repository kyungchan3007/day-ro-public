import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, posix } from "node:path";

/**
 * import 그래프로 e2e 고르기 (issue #496 · SDD D-02 변경 2026-12-09 · 참고: Flapfx develop `.agents/scripts/import-graph.mjs`)
 *
 * 바뀐 파일 → import 를 거꾸로 따라가 닿는 화면(`apps/web/src/app/**\/page.tsx`) → 그 주소를 `goto("/…")` 로 여는 spec.
 *   - 따라가는 import: 상대 경로 · `@/`(apps/web/src) · 워크스페이스 패키지(`@dayro/ui` 등, package.json exports) · CSS `@import`
 *     정적 import · `export … from` · `import()` · `require()` 를 모두 본다 (type import 도 이어진 것으로 본다 — 안전 쪽)
 *   - 화면 구간 파일(layout · template · loading · error · not-found · default)은 그 폴더 아래 화면 전부에 닿는다
 *   - 루트 구간 파일(app/layout.tsx 등) · app/globals.css 에 닿으면 `global` (호출한 쪽이 전체 e2e 로 돌린다)
 *   - spec 이 여는 주소: 자기 파일 + 자기가 import 하는 e2e 지원 파일(예: support/course-flow.ts)의 goto · toHaveURL · waitForURL
 *   - 내부 import(상대 · `@/` · 워크스페이스)를 하나라도 풀지 못하면 throw (빠진 연결로 좁게 고르지 않게)
 *   - e2e 지원 파일이 바뀌면 그 파일을 import 하는 spec 이 직접 골린다
 *   - 지운 파일: 그 파일을 import 하던 파일도 같은 PR 에서 바뀌어야 빌드 · 타입 검사가 통과하므로 그 파일들의 결과로 판단한다(deleted 표시)
 *     단 app/ 아래 · src 바로 아래 파일(BFF route · Next 파일 규약)은 import 로 이어지지 않아 deleted 로 보지 않는다
 * 경로 규칙: `root` = 워크스페이스(frontend) 폴더, 입력은 git 루트 기준(`prefix` + 워크스페이스 기준), 고른 spec 은 앱 기준(`src/e2e/…`).
 * 그래프를 만들 수 없으면 throw → 호출한 쪽이 전체 e2e 로 돈다 (D-04).
 */

const APP_DIR = "apps/web";
const SRC = `${APP_DIR}/src`;
const APP = `${SRC}/app`;
const E2E = `${SRC}/e2e`;
const PAGE = /^apps\/web\/src\/app\/(?:(.+)\/)?page\.(?:tsx|ts|jsx|js|mdx)$/;
const SEGMENT = /^apps\/web\/src\/app\/(?:(.+)\/)?(?:layout|template|loading|error|global-error|not-found|default)\.(?:tsx|ts|jsx|js)$/;
const GLOBAL_CSS = `${APP}/globals.css`;
const SPEC = /^apps\/web\/src\/e2e\/.+\.spec\.ts$/;
const SOURCE = /\.(?:tsx?|mts|cts|mjs|cjs|jsx?|css)$/;
const SKIP_DIRS = new Set(["node_modules", ".next", ".next-perf", ".open-next", ".turbo", "dist", "coverage", "storybook-static"]);
// import · export from · import()(주석 · 템플릿 문자열 포함) · require()
const IMPORT = /(?:\bfrom\s*|\bimport\s*(?:\(\s*(?:\/\*[\s\S]*?\*\/\s*)*)?|\brequire\s*\(\s*)(["'`])([^"'`\n]+)\1/g;
// import(변수) — 문자열이 아닌 인자 (주석은 건너뜀)
const DYNAMIC_IMPORT = /\bimport\s*\(\s*(?:\/\*[\s\S]*?\*\/\s*)*(?![\s"'`/)])/g;
// import("./x" + name) · require(`./x` + y) — 문자열 뒤에 ")" · "," 가 아닌 것이 이어지면 정적 경로가 아님
const CONCAT_IMPORT = /\b(?:import|require)\s*\(\s*(?:\/\*[\s\S]*?\*\/\s*)*(["'`])(?:\\.|(?!\1)[^\\\n])*\1(?!\s*[,)])/g;
/** 주석 지운 본문 (변수 import() 검사용 — 주석 속 "import(…)" 글자는 코드가 아님) */
const stripComments = (text) => text.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:\\"'`])\/\/.*$/gm, "$1");
// CSS @import "x" · @import url("x") · @import url(x)
const CSS_IMPORT = /@import\s+(?:url\(\s*)?(["']?)([^"'\s)]+)\1/g;
const EXTS = ["", ".ts", ".tsx", ".mts", ".mjs", ".js", ".jsx", ".css"];

const normalize = (path) => path.replaceAll("\\", "/").replace(/^\.\//, "");

/** 라우트 그룹 `(x)` · 병렬 라우트 `@x` 는 주소에 들어가지 않는다 */
const routeSegments = (dir) => (dir ? dir.split("/").filter((seg) => !/^\(.*\)$/.test(seg) && !seg.startsWith("@")) : []);

/** "apps/web/src/app/saved/[id]/page.tsx" → "/saved/[id]" */
export function routeOf(pagePath) {
  const match = normalize(pagePath).match(PAGE);
  if (!match) throw new Error(`화면 파일이 아님: ${pagePath}`);
  return `/${routeSegments(match[1]).join("/")}`;
}

/** 주소 → 구간 (쿼리 · 해시 · 빈 구간 제외) */
const pathSegments = (path) => path.split(/[?#]/)[0].split("/").filter(Boolean);

/** 화면 주소 구간이 goto 경로 구간을 여는지 — [x] 한 구간, [...x] 한 구간 이상, [[...x]] 0개 이상, `${…}` 는 아무 구간, 끝의 `**` 는 그 아래 전부 */
export function opens(routeSegs, pathSegs) {
  if (pathSegs.at(-1) === "**") {
    const head = pathSegs.slice(0, -1);
    return routeSegs.length >= head.length && opens(routeSegs.slice(0, head.length), head);
  }
  const last = routeSegs.at(-1) ?? "";
  if (/^\[\[\.\.\..+\]\]$/.test(last) || /^\[\.\.\..+\]$/.test(last)) {
    const head = routeSegs.slice(0, -1);
    const min = last.startsWith("[[") ? head.length : head.length + 1;
    return pathSegs.length >= min && opens(head, pathSegs.slice(0, head.length));
  }
  if (routeSegs.length !== pathSegs.length) return false;
  return routeSegs.every((seg, i) => /^\[.+\]$/.test(seg) || pathSegs[i].includes("${") || seg === pathSegs[i]);
}

function walk(root, dir, out) {
  const abs = join(root, dir);
  if (!existsSync(abs)) return;
  for (const name of readdirSync(abs)) {
    if (SKIP_DIRS.has(name) || name.startsWith(".")) continue;
    const rel = `${dir}/${name}`;
    if (statSync(join(root, rel)).isDirectory()) walk(root, rel, out);
    else if (SOURCE.test(name)) out.push(rel);
  }
}

/** packages/* 의 이름 → { dir, exports } */
function workspaces(root) {
  const map = new Map();
  const dir = join(root, "packages");
  if (!existsSync(dir)) return map;
  for (const name of readdirSync(dir)) {
    const pkgPath = join(dir, name, "package.json");
    if (!existsSync(pkgPath)) continue;
    const pkg = JSON.parse(readFileSync(pkgPath, "utf8")); // 깨진 package.json 은 throw → 전체 (D-04)
    map.set(pkg.name, { dir: `packages/${name}`, exports: pkg.exports ?? {} });
  }
  return map;
}

/** exports 값(문자열 · 조건 객체 · 배열) → 가능한 파일 경로 전부 (조건마다 다른 파일이면 모두 이어진 것으로 본다 — 안전 쪽) */
function exportTargets(target) {
  if (typeof target === "string") return [target];
  if (Array.isArray(target)) return target.flatMap(exportTargets);
  if (target && typeof target === "object") return Object.values(target).flatMap(exportTargets);
  return [];
}

/** 하위 경로 → 패키지 안 파일 경로들, exports 에 없으면 null */
function fromExports(ws, sub) {
  const key = sub ? `./${sub}` : ".";
  let exportsMap = ws.exports;
  // 최상위가 문자열 · 조건 객체("import" · "default" …)면 "." 하나로 본다
  if (typeof exportsMap === "string" || Array.isArray(exportsMap) || !Object.keys(exportsMap).some((k) => k.startsWith("."))) exportsMap = { ".": exportsMap };
  if (key in exportsMap) return exportTargets(exportsMap[key]).map((t) => posix.join(ws.dir, t));
  // 패턴이 여럿 맞으면 우선순위를 따지지 않고 모두 (안전 쪽)
  const out = [];
  for (const [pattern, raw] of Object.entries(exportsMap)) {
    const star = pattern.indexOf("*");
    if (star < 0) continue;
    const head = pattern.slice(0, star);
    const tail = pattern.slice(star + 1);
    if (key.startsWith(head) && key.endsWith(tail) && key.length >= head.length + tail.length) {
      const hole = key.slice(head.length, key.length - tail.length);
      out.push(...exportTargets(raw).map((t) => posix.join(ws.dir, t.replaceAll("*", hole))));
    }
  }
  return out.length > 0 ? out : null;
}

/** 경로 하나 → 실제 파일 (확장자 생략 · index · TS ESM 식 ".js" → ".ts" · 그 밖 파일(svg 등)은 디스크 확인) */
function resolveBase(base, files, root) {
  for (const ext of EXTS) if (files.has(base + ext)) return base + ext;
  const noJs = base.replace(/\.(?:m?js|jsx)$/, "");
  if (noJs !== base) for (const ext of EXTS.slice(1)) if (files.has(noJs + ext)) return noJs + ext;
  for (const ext of EXTS.slice(1)) if (files.has(`${base}/index${ext}`)) return `${base}/index${ext}`;
  // 그래프 밖 파일(앱 루트 설정 · 이미지 · json 등)도 디스크에 있으면 이어 둔다
  for (const ext of EXTS) {
    const abs = join(root, base + ext);
    if (existsSync(abs) && statSync(abs).isFile()) return base + ext;
  }
  return null;
}

/**
 * import 문자열 → { internal, targets }
 *   internal: 상대 경로 · `@/` · 워크스페이스 패키지 (그 밖 npm 패키지 · URL 은 false, 그래프 밖)
 *   targets: 이어진 파일들 — internal 인데 비어 있으면 풀지 못함(호출한 쪽이 그래프 실패로 처리)
 */
function resolveImport(spec, from, files, spaces, root) {
  if (spec.includes("${")) return { internal: true, targets: [] }; // 변수 경로는 어느 파일인지 알 수 없음 (외부 패키지 판정보다 먼저)
  let bases = null;
  if (spec.startsWith(".")) bases = [posix.normalize(posix.join(posix.dirname(from), spec))];
  else if (spec.startsWith("@/")) bases = [`${SRC}/${spec.slice(2)}`];
  else {
    const parts = spec.split("/");
    const nameLength = spec.startsWith("@") ? 2 : 1;
    const ws = spaces.get(parts.slice(0, nameLength).join("/"));
    if (!ws) return { internal: false, targets: [] };
    bases = fromExports(ws, parts.slice(nameLength).join("/")) ?? [];
  }
  const targets = bases.map((base) => resolveBase(base, files, root));
  return { internal: true, targets: targets.includes(null) ? [] : targets };
}

// goto · toHaveURL · waitForURL 의 첫 인자: 문자열 · 템플릿 | 정규식 리터럴 | 식별자(같은 파일 const)
const VISIT = /\.(?:goto|toHaveURL|waitForURL)\(\s*(?:(["'`])((?:\\.|(?!\1)[^\\])*)\1|\/((?:\\.|[^/\n\\])+)\/[a-z]*|([A-Za-z_$][\w$]*))/g;
const CONST_STRING = /\bconst\s+([A-Za-z_$][\w$]*)\s*=\s*(["'`])((?:\\.|(?!\2)[^\\])*)\2/g;

/**
 * 정규식 소스 → 주소. 앞쪽 고정 주소 뒤가 끝($) · 쿼리(\?) · 해시면 그 주소 그대로 ("\/login\/?\?next=" → "/login/"),
 * 뒤에 다른 패턴이 이어지면 그 아래 아무 주소("\/saved\/[^/]+$" → "/saved/**") — 좁게 고르지 않게. "/" 로 시작하지 않으면 null
 */
function regexPath(source) {
  const plain = source.replace(/^\^/, "").replaceAll("\\/", "/");
  const prefix = plain.match(/^\/[\w\-/]*/)?.[0];
  if (!prefix) return null;
  const rest = plain.slice(prefix.length).replace(/^\?/, "");
  const exact = rest === "" || rest.startsWith("$") || rest.startsWith("\\?") || rest.startsWith("#");
  if (exact) return prefix;
  // 패턴이 구간 중간에서 시작하면("\/saved-\d+") 그 불완전한 구간은 버리고 위 경로 아래 전부
  return `${prefix.slice(0, prefix.lastIndexOf("/") + 1)}**`;
}

/**
 * spec(또는 e2e 지원 파일)이 여는 "/…" 경로 — 직접 연 주소(goto)와 클릭 · 리다이렉트로 도착을 확인한 주소(toHaveURL · waitForURL)
 *   같은 파일의 `const X = "/…"` 를 goto(X) 로 쓴 것, 정규식 리터럴의 앞쪽 고정 주소 포함
 */
export function visitPaths(text) {
  const consts = new Map([...text.matchAll(CONST_STRING)].map((m) => [m[1], m[3]]));
  const out = [];
  for (const m of text.matchAll(VISIT)) {
    const path = m[2] ?? (m[3] !== undefined ? regexPath(m[3]) : consts.get(m[4]));
    if (typeof path === "string" && path.startsWith("/")) out.push(path);
  }
  return out;
}

/**
 * @param {{ root: string, prefix?: string }} opts root: 워크스페이스(frontend) 폴더 · prefix: git 루트 기준 워크스페이스 경로 + "/" (예: "frontend/")
 * @returns {{ pages: string[], reach: (file: string) => { pages: string[], testedPages: string[], specs: string[], global: boolean, deleted: boolean } }}
 *   reach 결과 — pages: 닿는 화면 전부 · testedPages: 그중 e2e 가 여는 화면 · specs: 고른 spec(앱 기준) · global: 루트 구간 · globals.css 에 닿음
 *     deleted: 그래프 범위(앱 src · packages/*\/src)의 소스인데 디스크에 없음(이 PR 에서 지움). 지운 화면 · 구간 파일은 주소로 spec 을 고른다
 */
export function buildImportGraph({ root, prefix = "" }) {
  if (!existsSync(join(root, APP))) throw new Error(`${APP} 가 없어 import 그래프를 만들 수 없음`);
  const list = [];
  walk(root, SRC, list);
  const pkgDir = join(root, "packages");
  if (existsSync(pkgDir)) for (const name of readdirSync(pkgDir)) walk(root, `packages/${name}/src`, list);
  const files = new Set(list);
  const spaces = workspaces(root);
  const texts = new Map();
  const imports = new Map(); // 파일 → 그 파일이 import 하는 파일들
  const importers = new Map(); // 파일 → 그 파일을 import 하는 파일들
  const unresolved = [];
  for (const file of list) {
    const text = readFileSync(join(root, file), "utf8");
    texts.set(file, text);
    const targets = new Set();
    for (const m of text.matchAll(file.endsWith(".css") ? CSS_IMPORT : IMPORT)) {
      const resolved = resolveImport(m[2], file, files, spaces, root);
      if (!resolved.internal) continue;
      if (resolved.targets.length === 0) unresolved.push(`${file} → ${m[2]}`);
      for (const to of resolved.targets) {
        if (to === file) continue;
        targets.add(to);
        if (!importers.has(to)) importers.set(to, new Set());
        importers.get(to).add(file);
      }
    }
    if (!file.endsWith(".css")) {
      const code = stripComments(text);
      for (const m of code.matchAll(DYNAMIC_IMPORT)) unresolved.push(`${file} → import(${code.slice(m.index + m[0].length, m.index + m[0].length + 20)}…)`);
      for (const m of code.matchAll(CONCAT_IMPORT)) unresolved.push(`${file} → ${m[0]}…`);
    }
    imports.set(file, targets);
  }
  // 내부 import 를 하나라도 풀지 못하면 그래프가 빠진 연결을 가진 채로 좁게 고를 수 있다 → 실패(호출한 쪽이 전체, D-04)
  if (unresolved.length > 0) {
    throw new Error(`풀지 못한 내부 import ${unresolved.length}개: ${unresolved.slice(0, 3).join(", ")}${unresolved.length > 3 ? " …" : ""}`);
  }

  const pages = list.filter((f) => PAGE.test(f)).sort();
  const routes = new Map(pages.map((p) => [p, routeSegments(p.match(PAGE)[1])]));

  // spec → 여는 경로 (자기 + 자기가 건너서 import 하는 e2e 지원 파일)
  const specs = list.filter((f) => SPEC.test(f)).sort();
  const specPaths = new Map();
  for (const spec of specs) {
    const seen = new Set();
    const stack = [spec];
    const paths = [];
    while (stack.length > 0) {
      const cur = stack.pop();
      if (seen.has(cur)) continue;
      seen.add(cur);
      paths.push(...visitPaths(texts.get(cur) ?? ""));
      for (const next of imports.get(cur) ?? []) if (next.startsWith(`${E2E}/`)) stack.push(next);
    }
    specPaths.set(spec, paths.map(pathSegments));
  }
  const toApp = (spec) => spec.slice(APP_DIR.length + 1);

  /** 구간 파일 폴더(app 기준) → 그 아래 화면들 */
  const pagesUnder = (dir) => pages.filter((p) => p.startsWith(`${APP}/${dir}/`));

  function reach(input) {
    const file = normalize(input);
    if (prefix && !file.startsWith(prefix)) return { pages: [], testedPages: [], specs: [], global: false, deleted: false };
    const start = prefix ? file.slice(prefix.length) : file;
    // 지운 소스: import 로만 쓰이는 파일이라 import 하던 파일이 함께 바뀌어야 빌드가 통과한다.
    //   app/ 아래(route.ts 처럼 fetch 로 부르는 BFF · Next 파일 규약)와 src 바로 아래(middleware 등 규약)는 import 로 이어지지 않으므로 제외 → 전체
    const deleted =
      !files.has(start) &&
      SOURCE.test(start) &&
      ((start.startsWith(`${SRC}/`) && !start.startsWith(`${APP}/`) && start.slice(SRC.length + 1).includes("/")) || /^packages\/[^/]+\/src\//.test(start));
    const hitPages = new Set();
    const hitSpecs = new Set();
    let global = false;
    const seen = new Set();
    const stack = [start];
    while (stack.length > 0) {
      const cur = stack.pop();
      if (seen.has(cur)) continue;
      seen.add(cur);
      if (cur === GLOBAL_CSS) global = true;
      const segment = cur.match(SEGMENT);
      if (segment) {
        if (!segment[1]) global = true;
        else for (const page of pagesUnder(segment[1])) hitPages.add(page);
      }
      if (PAGE.test(cur) && (files.has(cur) || cur === start)) hitPages.add(cur); // 지운 화면도 주소로 spec 을 고른다
      if (SPEC.test(cur) && files.has(cur)) hitSpecs.add(cur);
      for (const up of importers.get(cur) ?? []) stack.push(up);
    }
    const tested = new Set();
    for (const spec of specs) {
      const paths = specPaths.get(spec);
      for (const page of hitPages) {
        const route = routes.get(page) ?? routeSegments(page.match(PAGE)[1]);
        if (paths.some((segs) => opens(route, segs))) {
          hitSpecs.add(spec);
          tested.add(page);
        }
      }
    }
    return { pages: [...hitPages].sort(), testedPages: [...tested].sort(), specs: [...hitSpecs].map(toApp).sort(), global, deleted };
  }

  return { pages, reach };
}
