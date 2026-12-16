/**
 * 홈 커버플로우 동네 사진 만들기 (2026-12 디자인 개편 D-70).
 *
 * 원본 JPG(로컬 전용, 팀 저장소에 없음)를 화면용 WebP 로 바꾸고, 사진 표를 만든다.
 *   - 기기별 두 번 자르기: 모바일 3:2(400w · 800w) · 데스크톱 5:2(600w · 1200w)
 *   - WebP q72 · EXIF 제거(sharp 기본) · 세로 사진은 눈에 띄는 부분(attention) 기준으로 자름
 *   - 흐린 미리보기: 폭 20px WebP 를 base64 로 표에 넣는다(HTML 인라인, 약 200바이트)
 *   - 폴더 이름은 백엔드 지역 CSV 의 상권 코드(ASCII) — 동네 이름은 표의 키로만 쓴다
 *
 * 사용: node scripts/build-neighborhood-photos.mjs <원본 폴더> <region-curation.csv>
 *   원본 폴더 구조: <동네>/<동네>.jpg
 */
import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import sharp from "sharp";

const here = path.dirname(fileURLToPath(import.meta.url));
const appRoot = path.resolve(here, "..");
const outAssets = path.join(appRoot, "src/features/home/assets/neighborhoods");
const outTable = path.join(appRoot, "src/features/home/model/neighborhood-photos.generated.ts");

const VARIANTS = [
  { key: "m400", width: 400, ratio: 3 / 2 },
  { key: "m800", width: 800, ratio: 3 / 2 },
  { key: "d600", width: 600, ratio: 5 / 2 },
  { key: "d1200", width: 1200, ratio: 5 / 2 },
];
const QUALITY = 72;
const LQ_WIDTH = 20;

const [srcDir, csvPath] = process.argv.slice(2);
if (!srcDir || !csvPath) {
  console.error("사용: node scripts/build-neighborhood-photos.mjs <원본 폴더> <region-curation.csv>");
  process.exit(1);
}

/** 동네 이름 → 첫 상권 코드. */
function readCodes(file) {
  const [header, ...rows] = readFileSync(file, "utf8").trim().split(/\r?\n/);
  const cols = header.split(",");
  const codeAt = cols.indexOf("tradeAreaCode");
  const nameAt = cols.indexOf("displayName");
  const codes = new Map();
  for (const row of rows) {
    const cells = row.split(",");
    if (!codes.has(cells[nameAt])) codes.set(cells[nameAt], cells[codeAt]);
  }
  return codes;
}

function crop(input, width, ratio) {
  return sharp(input)
    .rotate()
    .resize({ width, height: Math.round(width / ratio), fit: "cover", position: sharp.strategy.attention });
}

const codes = readCodes(csvPath);
const names = readdirSync(srcDir, { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name)
  .sort((a, b) => a.localeCompare(b, "ko"));

const missing = [...codes.keys()].filter((name) => !names.includes(name));
const unknown = names.filter((name) => !codes.has(name));
if (missing.length || unknown.length) {
  console.error("사진 · 지역 목록 불일치", { missing, unknown });
  process.exit(1);
}

rmSync(outAssets, { recursive: true, force: true });
const imports = [];
const entries = [];

for (const name of names) {
  const code = codes.get(name);
  const input = readFileSync(path.join(srcDir, name, `${name}.jpg`));
  const dir = path.join(outAssets, code);
  mkdirSync(dir, { recursive: true });

  for (const { key, width, ratio } of VARIANTS) {
    await crop(input, width, ratio).webp({ quality: QUALITY }).toFile(path.join(dir, `${key}.webp`));
    imports.push(`import p${code}${key} from "../assets/neighborhoods/${code}/${key}.webp";`);
  }
  const lq = async (ratio) =>
    `data:image/webp;base64,${(await crop(input, LQ_WIDTH, ratio).webp({ quality: 50 }).toBuffer()).toString("base64")}`;
  const [lqM, lqD] = await Promise.all([lq(3 / 2), lq(5 / 2)]);
  entries.push(
    `  ${JSON.stringify(name)}: { m400: p${code}m400, m800: p${code}m800, d600: p${code}d600, d1200: p${code}d1200, lqM: ${JSON.stringify(lqM)}, lqD: ${JSON.stringify(lqD)} },`,
  );
  console.log(`✓ ${name} (${code})`);
}

writeFileSync(
  outTable,
  `// 자동 생성 파일 — 손으로 고치지 말 것. 다시 만들기: node scripts/build-neighborhood-photos.mjs (D-70)
import type { NeighborhoodPhoto } from "./neighborhood-photo";

${imports.join("\n")}

/** 동네 이름(백엔드 displayName) → 화면용 사진. */
export const NEIGHBORHOOD_PHOTOS: Readonly<Record<string, NeighborhoodPhoto>> = {
${entries.join("\n")}
};
`,
);
console.log(`${names.length}곳 → ${path.relative(appRoot, outTable)}`);
