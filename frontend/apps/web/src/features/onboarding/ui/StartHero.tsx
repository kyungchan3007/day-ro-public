import { LogoFull } from "@dayro/ui";
import { onboardingStatic } from "@/shared/static/onboarding";
import { Icon3d } from "@/shared/ui/icon3d";
import { FillText, LineReveal, motionClass, motionOrder } from "@/shared/ui/motion";

import { toEmphasisLines } from "../model/emphasis-lines";

import styles from "./css/StartHero.module.css";

/** 제목 줄 수(2) 뒤로 부제 · 칩이 이어지는 등장 순서(70ms 단위, 시안 26). */
const SUB_ORDER = 3;
const KEYWORDS_ORDER = 5;

/**
 * start-hero : 시작 화면(비회원 첫 진입) 위쪽 소개 (features/onboarding, issue #230 · #528).
 * 로고 · 한 줄 소개 · 설명 · 키워드 칩. 가운데 정렬.
 * 모션(시안 26 · 모션 규칙 H 첫 화면): 로고 고정 → 제목 줄마다 줄 가림 + "딱 맞는" 보라 채움 → 부제 → 칩 하나씩.
 */
export function StartHero() {
  const { headline, sub, keywords, keywordsLabel } = onboardingStatic.start;

  return (
    <section className={styles.hero} aria-labelledby="start-headline">
      <span className={styles.logo}>
        <LogoFull width={150} priority />
      </span>
      <h1 id="start-headline" className={styles.headline}>
        {toEmphasisLines(headline).map((line, order, lines) => (
          <LineReveal key={order} order={order}>
            {line.map((segment, index) =>
              segment.em ? (
                <em key={index} className="not-italic">
                  <FillText>{segment.text}</FillText>
                </em>
              ) : (
                <span key={index}>{segment.text}</span>
              ),
            )}
            {/* 줄 끝 띄어쓰기: 읽기 프로그램 · 복사 시 줄 사이 단어가 붙지 않게(LineRevealText 와 같음). */}
            {order < lines.length - 1 ? " " : null}
          </LineReveal>
        ))}
      </h1>
      <p className={`${styles.sub} ${motionClass.softIn} whitespace-pre-line`} style={motionOrder(SUB_ORDER)}>
        {sub}
      </p>
      <ul
        className={`${styles.keywords} ${motionClass.fadeCascade}`}
        style={motionOrder(KEYWORDS_ORDER)}
        aria-label={keywordsLabel}
      >
        {keywords.map((keyword) => (
          <li key={keyword.label}>
            <Icon3d name={keyword.icon} size={20} />
            {keyword.label}
          </li>
        ))}
      </ul>
    </section>
  );
}
