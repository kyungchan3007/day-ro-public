// For more info, see https://example.invalid
import storybook from "eslint-plugin-storybook";

import { readFileSync } from "node:fs";

import dayro from "@dayro/eslint-plugin";
import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

// 코드 전체에 적용하는 금지 규칙. 묶음 · 슬라이스 규칙이 같은 rule 을 덮어쓰므로 항상 함께 넘긴다.
const baseSyntax = [{
        selector: "ImportDeclaration[source.value='zod/mini'] > :matches(ImportSpecifier, ImportDefaultSpecifier)",
        message: "Use import * as z from 'zod/mini'. Importing the named z namespace object retains locales/toJSONSchema in the bundle; named/default imports are prohibited to preserve this convention.",
      }, {
        selector: "ImportDeclaration[source.value='zod/mini'][specifiers.length=0]",
        message: "Use import * as z from 'zod/mini'; side-effect imports do not follow the contract import convention.",
      }, {
        selector: ":matches(ExportNamedDeclaration, ExportAllDeclaration)[source.value='zod/mini']",
        message: "Import zod/mini as a namespace at its use site; re-exports can reintroduce the z namespace object and retain locales/toJSONSchema.",
      }, {
        selector: "ImportExpression[source.value='@dayro/ui']",
        message: "@dayro/ui 배럴은 정적으로 import 합니다(이름 단위 경계 규칙을 동적 import 로 우회하지 않음).",
      }];

const basePatterns = [{
          regex: "^zod(?:$|/(?!mini$|v4/core$|v4/locales/en\\.js$))",
          message: "Use zod/mini for contracts, zod/v4/core for errors, or zod/v4/locales/en.js for the English locale.",
        },
        // UI 3층 경계(issue #381). 실제 resolve 검사는 tooling/ui-guard(boundaries)가 함께 한다.
        {
          regex: "^@dayro/ui/(?!(?:hooks|tokens|theme\\.css|font\\.css)$)",
          message: "@dayro/ui 는 공개 경로(@dayro/ui · @dayro/ui/hooks · @dayro/ui/tokens · @dayro/ui/theme.css · @dayro/ui/font.css)로만 import 합니다(packages/ui/package.json exports).",
        }, {
          regex: "^@dayro/ui$",
          importNames: ["BottomSheet"],
          message: "web 시트는 앱 폭이 들어간 @/shared/ui 의 BottomSheet 를 씁니다.",
        }, {
          regex: "^dayro-admin(?:/|$)|(?:^|/)apps/admin(?:/|$)|^(?:\\.\\./)+admin/",
          message: "web 은 admin 앱 코드를 import 하지 않습니다. 두 앱이 함께 쓰면 packages/ui 로 승격하세요.",
        }, {
          regex: "^@/(?:.*/)?\\.\\.(?:/|$)",
          message: "@/ alias 로 src 밖에 나가지 않습니다(@/../.. 금지).",
        }, {
          regex: "^(?:\\.\\./)+packages/",
          message: "패키지는 상대 경로가 아니라 패키지 이름(@dayro/ui)으로 import 합니다.",
        }];

// UI 소유권(issue #381). 원본은 ui-owners.json, 상대 경로까지 푸는 검사는 tooling/ui-guard(boundaries)가 한다.
const owners = JSON.parse(readFileSync(new URL("./ui-owners.json", import.meta.url), "utf8"));

/** esquery 정규식은 `/` 를 쓸 수 없어 `.` 로 바꾼다. */
const forSelector = (regex) => regex.replaceAll("/", ".");

function restrict(files, regexes, message) {
  return {
    files,
    rules: {
      "no-restricted-imports": ["error", { patterns: [...basePatterns, ...regexes.map((regex) => ({ regex, message }))] }],
      "no-restricted-syntax": ["error", ...baseSyntax, ...regexes.flatMap((regex) => [
        { selector: `ImportExpression[source.value=/${forSelector(regex)}/]`, message },
        { selector: `CallExpression[callee.name='require'][arguments.0.value=/${forSelector(regex)}/]`, message },
      ])],
    },
  };
}

const isFile = (member) => /\.[a-z]+$/.test(member);
const memberGlob = (member) => (isFile(member) ? `src/${member}` : `src/${member}/**`);

const ownershipConfigs = [
  restrict(["src/shared/**", "src/entities/**"], ["^@/(?:groups|features|widgets|app)(?:/|$)"], "shared · entities 는 위 층(groups · features · widgets · app)을 import 하지 않습니다."),
  // shared/api 계약 테스트는 BFF 라우트 핸들러를 실제로 호출한다(ui-guard ownership.ts 의 같은 테스트 전용 예외).
  // 예전엔 상대경로라 문자열 규칙을 비껴갔다 — alias 로 바꾸며 예외를 명시한다(2026-11-18, 3단계). 라우트 외 app · 위 층은 계속 금지.
  restrict(["src/shared/api/**/*.test.ts", "src/shared/api/**/*.test.tsx"], ["^@/(?:groups|features|widgets)(?:/|$)", "^@/app(?:/(?!api/)|$)"], "shared/api 테스트는 app/api 라우트 핸들러만 import 할 수 있습니다(그 밖의 위 층 금지)."),
  ...Object.keys(owners.routeGroups).map((group) =>
    restrict([`src/groups/${group}/**`], [`^@/groups(?:$|/(?!${group}(?:/|$)))`, "^@/(?:features|widgets|app)(?:/|$)"], `${group} 묶음은 다른 묶음이나 위 층을 import 하지 않습니다.`)),
  restrict(owners.unownedSlices.map(memberGlob), ["^@/groups(?:/|$)"], "어느 묶음에도 속하지 않는 슬라이스는 묶음 UI 를 쓰지 않습니다(L1 · L2 만)."),
  // 파일 단위 소속이 디렉터리 항목보다 우선하도록 디렉터리 → 파일 순으로 둔다(flat config 는 뒤가 이긴다).
  ...Object.entries(owners.routeGroups)
    .flatMap(([group, members]) => members.map((member) => ({ group, member })))
    .sort((a, b) => Number(isFile(a.member)) - Number(isFile(b.member)))
    .map(({ group, member }) =>
      restrict([memberGlob(member)], [`^@/groups(?!/${group}$)(?:/|$)`], `${member} 는 ${group} 묶음 소속입니다. @/groups/${group} 배럴로만 import 합니다.`)),
];

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    rules: {
      "no-restricted-syntax": ["error", ...baseSyntax],
      "no-restricted-imports": ["error", {
        patterns: [...basePatterns],
      }],
    },
  },
  ...ownershipConfigs,
  // 브라우저 저장소는 safeStorage 로만(역할분담 7단계) — 사파리 비공개 모드 · 저장소 차단에서 예외를 삼키는 규칙을 한 곳에 둔다.
  // 저장값 정리(clearDayroStorage)처럼 Storage 객체 자체가 필요한 곳은 window[area] 로 받는다. 테스트 · e2e 는 직접 다룬다.
  // window[area] 같은 계산 접근 · self.localStorage 는 막지 않는다(위 정리 함수 · safeStorage 자신이 쓰는 형태) — 새 코드는 safeStorage 를 쓴다.
  {
    files: ["src/**/*.{ts,tsx}"],
    ignores: ["src/shared/lib/safe-storage.ts", "src/**/*.test.{ts,tsx}", "src/**/test/**", "src/**/*.stories.tsx", "src/mocks/**", "src/e2e/**"],
    rules: {
      "no-restricted-globals": ["error",
        { name: "localStorage", message: "브라우저 저장소는 @/shared/lib/safe-storage 의 safeStorage 로 다룹니다." },
        { name: "sessionStorage", message: "브라우저 저장소는 @/shared/lib/safe-storage 의 safeStorage 로 다룹니다." },
      ],
      "no-restricted-properties": ["error",
        { object: "window", property: "localStorage", message: "브라우저 저장소는 @/shared/lib/safe-storage 의 safeStorage 로 다룹니다." },
        { object: "window", property: "sessionStorage", message: "브라우저 저장소는 @/shared/lib/safe-storage 의 safeStorage 로 다룹니다." },
        { object: "globalThis", property: "localStorage", message: "브라우저 저장소는 @/shared/lib/safe-storage 의 safeStorage 로 다룹니다." },
        { object: "globalThis", property: "sessionStorage", message: "브라우저 저장소는 @/shared/lib/safe-storage 의 safeStorage 로 다룹니다." },
      ],
    },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    // 성능 분석용 빌드 산출물 (PERF_SOURCEMAPS=1, scripts/perf)
    ".next-perf/**",
    "out/**",
    "build/**",
    "storybook-static/**",
    // Cloudflare(OpenNext·wrangler) 빌드 산출물
    ".open-next/**",
    ".wrangler/**",
    "cloudflare-env.d.ts",
    ".claude/skills/**",
    "next-env.d.ts",
    // MSW 생성물(파일 상단 "수정 금지") — 직접 고치지 않고 검사에서 뺀다 (issue #280)
    "public/mockServiceWorker.js",
  ]),
  ...storybook.configs["flat/recommended"],
  // tsx 는 화면만 그린다(상태 · 효과는 커스텀 훅, 계산은 lib) — tooling/eslint-plugin
  ...dayro.configs.tsx,
  // 한 줄 300자 넘지 않기(issue #559). 자동 생성 파일(*.generated.ts)은 손으로 고치지 않아 뺀다.
  {
    files: ["**/*.{js,jsx,mjs,cjs,ts,tsx}"],
    ignores: ["**/*.generated.ts"],
    rules: { "max-len": ["error", { code: 300, ignoreUrls: true }] },
  },
]);

export default eslintConfig;
