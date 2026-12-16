import { homeStatic } from "@/shared/static/home";
import { LineReveal, Reveal } from "@/shared/ui/motion";

import { HomePurposeLink } from "./HomePurposeLink";

import styles from "./css/HomePurposes.module.css";

/** "어떤 만남인가요?" 목적 카드 4개 (D-40 · D-41). 제목은 줄 가림, 카드는 스크롤로 들어올 때 하나씩 펴진다(D-43). */
export function HomePurposes() {
  const { heading, label, href, items } = homeStatic.purposes;
  return (
    <>
      <h2 className={styles.heading}>
        {/* 큰 제목 줄 가림 등장(모션 규칙 B) — 목적 카드처럼 스크롤로 들어올 때 */}
        <LineReveal trigger="scroll">{heading}</LineReveal>
      </h2>
      <section aria-label={label}>
        <Reveal trigger="scroll" className={styles.grid}>
          {/* 등장(젖힘)은 감싼 칸이, 눌림(0.97)은 링크가 — 등장 애니메이션이 눌림 transform 을 덮지 않게 */}
          {items.map((item) => (
            <div key={item.purpose} className={styles.cell}>
              <HomePurposeLink {...item} href={href} />
            </div>
          ))}
        </Reveal>
      </section>
    </>
  );
}
