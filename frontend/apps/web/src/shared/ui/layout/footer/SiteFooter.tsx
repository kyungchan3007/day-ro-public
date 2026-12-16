import { cn, LogoHorizontal } from "@dayro/ui";

import { SiteLegalLinks, type SiteLegalLink } from "./SiteLegalLinks";
import styles from "./SiteFooter.module.css";

export type SiteFooterLink = SiteLegalLink;

export interface SiteFooterProps {
  links: readonly SiteFooterLink[];
  copyright: string;
  className?: string;
}

/**
 * site-footer : 로고 + 정책 링크 + 저작권 푸터 (issue #230).
 * 홈 화면에만 있던 푸터를 시작 화면(비회원 첫 진입)도 같이 쓰도록 공용으로 옮겼다.
 * 문구는 `shared/static/site` 를 호출부가 넘긴다.
 */
export function SiteFooter({ links, copyright, className }: SiteFooterProps) {
  return (
    <footer className={cn("bg-surface", styles.footer, className)}>
      <div className={styles.footerRow}>
        <LogoHorizontal height={18} className="shrink-0" />
        <SiteLegalLinks links={links} />
      </div>
      <p className="text-center text-label text-text-muted">{copyright}</p>
    </footer>
  );
}
