/**
 * 공통 소유자 규칙 — "2곳 규칙" (SDD 2026-11-18-shared-ownership 5절).
 *
 * 소비 단위 = `features/<x>` + `widgets/<x>`(같은 이름 한 쌍) · `groups/<g>` · `entities/<d>`.
 * `app/**` · test · story · ui-preview · e2e · mocks 는 소비 단위로 세지 않는다.
 *
 * - cross-unit-internal: 한 슬라이스가 소유한 모듈을 다른 소비 단위(또는 app)가 **공개 진입점이 아닌 내부 경로**로 import.
 *   공개 진입점 = 슬라이스 루트(`features/x` → index) + manifest `publicEntries` 에 등록한 좁은 진입점.
 *   위층이 아래층의 공개 진입점을 쓰는 것은 정상 조합이다.
 * - same-layer-cross-slice: 같은 층의 다른 슬라이스 import(공개 진입점이어도).
 * - domain-in-shared: shared 경로에 도메인 단어(course · place · situation …)가 들어감 — entities 로 옮길 대상(금지, 예외는 manifest).
 * - (경고만) under-shared: 공통 위치(shared · entities · groups) 모듈을 쓰는 소비 단위가 1개 이하 — 소비자 쪽으로 내릴 후보.
 *
 * 오류 모드(2026-11-18 역할분담 10단계, 기준선 0건이 되어 삭제): 위 세 위반은 한 건이라도 있으면 실패. under-shared 는 경고만 낸다.
 */
import { readFileSync } from "node:fs";

import { dynamicSpecifiers, moduleSpecifiers } from "./boundaries";
import { resolveInSource } from "./ownership";
import { listFiles, relativeTo, type Owners, type Target } from "./targets";

const SCRIPT = /\.(?:tsx?|mts|cts|mjs|cjs|jsx?)$/;

/** 소비 단위로 세지 않는 파일(문서 · 테스트 · 견본 · e2e · 목). */
export function isNonRuntime(file: string): boolean {
  return (
    /\.(?:test|spec|stories)\.[jt]sx?$/.test(file) ||
    /(^|\/)(?:test|tests|__tests__|stories|mocks)\//.test(file) ||
    file.startsWith("e2e/") ||
    file.startsWith("app/ui-preview/")
  );
}

export type Unit =
  | { kind: "slice"; name: string }
  | { kind: "group"; name: string }
  | { kind: "entity"; name: string }
  | { kind: "shared" }
  | { kind: "app" };

/** src 기준 경로의 소비 단위. 해당 없음(설정 · 루트 파일 등)은 null. */
export function unitOf(file: string): Unit | null {
  const [layer, name] = file.split("/");
  if ((layer === "features" || layer === "widgets") && name) return { kind: "slice", name };
  if (layer === "groups" && name) return { kind: "group", name };
  if (layer === "entities" && name) return { kind: "entity", name };
  if (layer === "shared") return { kind: "shared" };
  if (layer === "app") return { kind: "app" };
  return null;
}

export function unitKey(unit: Unit): string {
  return unit.kind === "shared" || unit.kind === "app" ? unit.kind : `${unit.kind}:${unit.name}`;
}

/** 다른 단위가 써도 되는 진입점인지. 슬라이스 루트(index) 또는 manifest 등록 진입점. */
export function isPublicEntry(destination: string, owners: Owners): boolean {
  const parts = destination.split("/");
  const [layer] = parts;
  if (layer === "features" || layer === "widgets") {
    if (parts.length === 2) return true;
    return (owners.publicEntries ?? []).includes(destination);
  }
  // groups 는 루트만(기존 규칙), entities 는 루트만.
  if (layer === "groups" || layer === "entities") return parts.length === 2 || (owners.publicEntries ?? []).includes(destination);
  return true;
}

export interface ImportEdge {
  consumer: string;
  destination: string;
  specifier: string;
}

/**
 * 앱 내부 import 간선(src 기준). 기본은 런타임 소스만 — 소유권은 test · story · e2e · mocks 를 세지 않는다.
 * @param options.includeNonRuntime 상대경로 규칙처럼 테스트 · 스토리도 함께 지켜야 하는 검사에서 true.
 */
export function collectEdges(target: Target, options: { includeNonRuntime?: boolean } = {}): ImportEdge[] {
  return listFiles(target.src)
    .filter((file) => SCRIPT.test(file))
    .flatMap((file) => {
      const consumer = relativeTo(target.src, file);
      if (!options.includeNonRuntime && isNonRuntime(consumer)) return [];
      const source = readFileSync(file, "utf8");
      const specifiers = [...new Set([...moduleSpecifiers(file, source), ...dynamicSpecifiers(file, source)])];
      return specifiers.flatMap((specifier) => {
        const destination = resolveInSource(target, file, specifier);
        return destination ? [{ consumer, destination, specifier }] : [];
      });
    });
}

/** 공개 진입점이 아닌 다른 단위 내부 경로 import (`소비 파일 → 목적지`). */
export function findCrossUnitInternal(edges: ImportEdge[], owners: Owners): string[] {
  const found = new Set<string>();
  for (const { consumer, destination } of edges) {
    const from = unitOf(consumer);
    const to = unitOf(destination);
    if (!from || !to || to.kind === "shared" || to.kind === "app") continue;
    if (unitKey(from) === unitKey(to)) continue;
    if (isPublicEntry(destination, owners)) continue;
    found.add(`${consumer} → ${destination}`);
  }
  return [...found].sort();
}

/**
 * 같은 층의 다른 슬라이스 import(features → features, widgets → widgets). 공개 진입점이어도 센다.
 * 같은 층끼리 의존하면 공통 개념(타입 · 화면 조각)이 한 슬라이스에 갇혀 있다는 신호 → entities · groups 로 올릴 대상.
 */
export function findSameLayerCrossSlice(edges: ImportEdge[]): string[] {
  const found = new Set<string>();
  for (const { consumer, destination } of edges) {
    const [fromLayer, fromName] = consumer.split("/");
    const [toLayer, toName] = destination.split("/");
    if ((fromLayer === "features" || fromLayer === "widgets") && fromLayer === toLayer && fromName !== toName) {
      found.add(`${consumer} → ${destination}`);
    }
  }
  return [...found].sort();
}

function isExempt(module: string, owners: Owners): boolean {
  return (owners.sharedExemptions ?? []).some(({ path: entry }) => module === entry || module.startsWith(`${entry}/`));
}

/**
 * 공통 위치(shared · entities · groups) 모듈별 소비 단위 수가 1 이하인 것(보고용).
 * 같은 공통 단위 안의 import(배럴 · 재export)는 따라가서, 그 너머의 실제 소비 단위를 센다. app 은 세지 않는다(소비 단위 정의).
 */
export function findUnderShared(edges: ImportEdge[], owners: Owners): string[] {
  const importers = new Map<string, Set<string>>();
  for (const { consumer, destination } of edges) {
    const set = importers.get(destination) ?? new Set<string>();
    set.add(consumer);
    importers.set(destination, set);
  }
  const moduleOf = (file: string) => file.replace(/\.(?:tsx?|jsx?)$/, "").replace(/\/index$/, "");
  const results: string[] = [];
  for (const module of importers.keys()) {
    const home = unitOf(module);
    if (!home || (home.kind !== "shared" && home.kind !== "group" && home.kind !== "entity")) continue;
    if (isExempt(module, owners)) continue;
    const homeKey = unitKey(home);
    const units = new Set<string>();
    const seen = new Set<string>([module]);
    const queue = [module];
    while (queue.length > 0) {
      const current = queue.shift()!;
      for (const importer of importers.get(current) ?? []) {
        const unit = unitOf(importer);
        if (!unit || unit.kind === "app") continue;
        if (unitKey(unit) === homeKey) {
          const next = moduleOf(importer);
          if (!seen.has(next)) {
            seen.add(next);
            queue.push(next);
          }
        } else {
          units.add(unitKey(unit));
        }
      }
    }
    if (units.size <= 1) results.push(`${module} (소비 단위 ${units.size}: ${[...units].join(", ") || "없음"})`);
  }
  return results.sort();
}

/** 상대경로가 머물 수 있는 범위: 슬라이스(features/x · widgets/x 각각) · 묶음 · 도메인 하나, 또는 shared · app 전체. */
export function relativeScopeOf(file: string): string | null {
  const [layer, name] = file.split("/");
  if ((layer === "features" || layer === "widgets" || layer === "groups" || layer === "entities") && name) return `${layer}/${name}`;
  if (layer === "shared" || layer === "app") return layer;
  return null;
}

/**
 * 범위 밖으로 나가는 상대경로 import(`../../shared/…` 등). alias(`@/…`)로 써야 경계 검사 · 사용처 집계가 빠지지 않는다.
 * 기준선 없음 — 0건이어야 한다(3단계에서 일괄 변경).
 */
export function findRelativeCrossScope(edges: ImportEdge[]): string[] {
  const found = new Set<string>();
  for (const { consumer, destination, specifier } of edges) {
    if (!specifier.startsWith(".")) continue;
    const from = relativeScopeOf(consumer);
    if (from === null) continue;
    if (relativeScopeOf(destination) !== from) found.add(`${consumer} → ${specifier}`);
  }
  return [...found].sort();
}

/** 도메인 용어(대소문자 · 카멜 표기 포함). shared 경로(파일 · 폴더 이름)에 들어가면 entities 로 옮길 후보. */
const DOMAIN_WORDS = /course|place|situation|purpose|saved|survey|region|naver/i;

/** shared 경로에 도메인 단어가 들어간 모듈(보고용). */
export function findDomainInShared(target: Target, owners: Owners): string[] {
  return listFiles(target.src)
    .map((file) => relativeTo(target.src, file))
    .filter((file) => file.startsWith("shared/") && SCRIPT.test(file) && !isNonRuntime(file))
    .filter((file) => DOMAIN_WORDS.test(file.slice("shared/".length)))
    .filter((file) => !isExempt(file.replace(/\.(?:tsx?|jsx?)$/, "").replace(/\/index$/, ""), owners))
    .sort();
}
