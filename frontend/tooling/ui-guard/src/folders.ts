/**
 * 폴더 평면화 방지(2026-12-06, SDD husky-coding-rules §6).
 * - 한 폴더 바로 아래 코드 파일은 MAX_FILES_PER_FOLDER 개까지 — 넘으면 주제별 하위 폴더로 묶는다
 * - 앱 src 바로 아래 공용 평면 폴더(hooks · utils · components · helpers · lib · common) 금지 — 슬라이스(도메인) 안에 둔다
 */
import { existsSync } from "node:fs";
import path from "node:path";

import { listFiles, relativeTo, type Target } from "./targets";

export const MAX_FILES_PER_FOLDER = 10;

/** 앱 src 바로 아래에 두지 않는 공용 평면 폴더. */
export const BANNED_TOP_FOLDERS = ["hooks", "utils", "components", "helpers", "lib", "common"];

const CODE_FILE = /\.(ts|tsx|js|jsx|mjs|cjs)$/;
const NOT_COUNTED = /\.(test|spec|stories)\.(ts|tsx|js|jsx|mjs|cjs)$|\.d\.ts$/;
/** 세지 않는 폴더(테스트 · e2e · 가짜 데이터 · 스토리 · 미리보기). */
const SKIPPED_SEGMENT = new Set(["test", "tests", "e2e", "mocks", "stories", "__fixtures__", "fixtures", "ui-preview"]);

export interface OverfullFolder {
  folder: string;
  count: number;
}

/**
 * 폴더별 직속 코드 파일 수가 상한을 넘는 곳.
 * @param files src 기준 상대 경로(슬래시).
 */
export function overfullFolders(files: string[], max = MAX_FILES_PER_FOLDER): OverfullFolder[] {
  const counts = new Map<string, number>();
  for (const file of files) {
    if (!CODE_FILE.test(file) || NOT_COUNTED.test(file)) continue;
    const folder = path.posix.dirname(file);
    if (folder.split("/").some((segment) => SKIPPED_SEGMENT.has(segment))) continue;
    counts.set(folder, (counts.get(folder) ?? 0) + 1);
  }
  return [...counts]
    .filter(([, count]) => count > max)
    .map(([folder, count]) => ({ folder, count }))
    .sort((a, b) => b.count - a.count || a.folder.localeCompare(b.folder));
}

/** 대상의 평면 폴더 보고. */
export function flatFolderViolations(target: Target): string[] {
  const files = listFiles(target.src).map((file) => relativeTo(target.src, file));
  const overfull = overfullFolders(files).map(
    ({ folder, count }) => `${target.name}:${folder} — 직속 코드 파일 ${count}개(최대 ${MAX_FILES_PER_FOLDER}). 주제별 하위 폴더로 묶는다`,
  );
  // 범용 패키지(ui)는 공개 진입점이 폴더(hooks · lib)라 앱에만 건다
  const banned =
    target.name === "ui"
      ? []
      : BANNED_TOP_FOLDERS.filter((name) => existsSync(path.join(target.src, name))).map(
          (name) => `${target.name}:${name}/ — 앱 src 바로 아래 공용 평면 폴더. 슬라이스(features · widgets · shared/<영역>) 안에 둔다`,
        );
  return [...banned, ...overfull];
}
