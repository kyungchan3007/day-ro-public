import type { EmphasisSegment } from "@/shared/static/onboarding";

/**
 * 강조 조각 배열을 줄("\n")마다 나눈다 — 큰 제목 줄 가림 등장(모션 규칙 B)은 줄 하나씩 올라오므로.
 * 조각 안의 "\n" 에서 끊고, 강조 여부는 나뉜 조각이 그대로 물려받는다. 빈 조각은 버린다.
 * @param segments 시작 화면 제목 같은 강조 조각 배열.
 * @returns 줄마다 조각 배열. 줄바꿈이 없으면 한 줄.
 */
export function toEmphasisLines(segments: readonly EmphasisSegment[]): EmphasisSegment[][] {
  const lines: EmphasisSegment[][] = [[]];
  for (const segment of segments) {
    segment.text.split("\n").forEach((part, index) => {
      if (index > 0) lines.push([]);
      if (part) lines[lines.length - 1].push(segment.em ? { text: part, em: true } : { text: part });
    });
  }
  return lines;
}
