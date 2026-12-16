import { homeStatic } from "@/shared/static/home";
import { LineReveal } from "@/shared/ui/motion";

import styles from "./css/HomeNeighborhoods.module.css";

/**
 * 홈 제목 "오늘은 어디서 / 만날까요?" — 부제 없음(D-35). 커버플로우 무대 안 · 동네가 없을 때 같은 모양.
 * 큰 제목 줄마다 줄 가림 등장(모션 규칙 B · D-16), 둘째 줄은 70ms 늦게.
 */
export function HomeHeading() {
  return (
    <h1 className={styles.title}>
      {homeStatic.heading.split("\n").map((line, index) => (
        <LineReveal key={line} order={index}>
          {line}
        </LineReveal>
      ))}
    </h1>
  );
}
