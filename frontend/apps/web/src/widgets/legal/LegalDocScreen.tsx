import { AppShell, NavTitle } from "@/shared/ui";
import { AccountNavBar } from "@/features/auth/nav";
import type { LegalBlock, LegalDoc } from "@/shared/static/legal";
import styles from "./css/LegalDocScreen.module.css";
import { ROUTES } from "@/shared/config/routes";

export interface LegalDocScreenProps {
  doc: LegalDoc;
}

/**
 * 법적 고지 문서 화면 (widgets/legal).
 *
 * 이용약관 · 개인정보 처리방침처럼 "제목 + 조항 나열" 형태의 정적 문서를 공통으로 렌더한다.
 *   - NavBar(뒤로가기 → 홈) + 상단 안내 상자(서문) + 조항 섹션 목록.
 *   - 섹션 본문은 블록(문단 · 조항 · 목록 · 표) 단위로 그린다. 표는 감싼 요소만 가로로 스크롤한다.
 *   - 본문은 shared/static/legal. server component 로 SSR/SSG 렌더.
 */
export function LegalDocScreen({ doc }: LegalDocScreenProps) {
  const { title, notice, updatedAt, sections } = doc;

  return (
    <AppShell
      nav={
        <AccountNavBar
          backHref={ROUTES.home}
          center={
            <NavTitle>{title}</NavTitle>
          }
        />
      }
    >
      <div className={styles.content}>
        <header className={styles.header}>
          <h1 className="text-title-lg leading-7 font-bold text-text-strong">{title}</h1>
          <p className="text-meta leading-4 text-text-disabled">최종 업데이트 {updatedAt}</p>
          <p className={`${styles.notice} text-label leading-relaxed text-text-muted`}>
            {notice}
          </p>
        </header>

        <div className={styles.sections}>
          {sections.map((section) => (
            <section
              key={section.heading}
              className={section.appendix ? `${styles.section} ${styles.appendix}` : styles.section}
            >
              <h2 className="text-body font-bold text-text-strong">{section.heading}</h2>
              {section.blocks.map((block, index) => (
                <LegalBlockView key={index} block={block} />
              ))}
            </section>
          ))}
        </div>
      </div>
    </AppShell>
  );
}

const textClass = "text-control leading-relaxed text-text-secondary";

/** 본문 블록 하나. 종류별 마크업만 다르고 글자 크기 · 색은 같다. */
function LegalBlockView({ block }: { block: LegalBlock }) {
  switch (block.kind) {
    case "paragraph":
      return <p className={textClass}>{block.text}</p>;
    case "clause":
      return <p className={`${styles.clause} ${textClass}`}>{block.text}</p>;
    case "ordered":
    case "bullets": {
      const List = block.kind === "ordered" ? "ol" : "ul";
      return (
        <List className={`${block.kind === "ordered" ? styles.ordered : styles.bullets} ${textClass}`}>
          {block.items.map((item) =>
            typeof item === "string" ? (
              <li key={item}>{item}</li>
            ) : (
              // 용어 정의(이용약관 제2조): 용어를 굵게 두고 설명을 잇는다.
              <li key={item.term}>
                <strong className="font-bold text-text-strong">{item.term}</strong> : {item.text}
              </li>
            ),
          )}
        </List>
      );
    }
    case "table":
      return (
        // 좁은 화면에서는 표만 가로로 밀어 본다(페이지는 넘치지 않는다). 키보드로도 스크롤할 수 있게 포커스를 받는다.
        <div className={styles.tableWrap} tabIndex={0} role="region" aria-label={`${block.headers.join(", ")} 표`}>
          <table className={`${styles.table} text-label leading-relaxed text-text-secondary`}>
            <thead>
              <tr>
                {block.headers.map((header) => (
                  <th key={header} scope="col" className="font-bold text-text-strong">
                    {header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {block.rows.map((row, rowIndex) => (
                <tr key={rowIndex}>
                  {row.map((cell, cellIndex) => (
                    <td key={cellIndex}>{cell}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
  }
}
