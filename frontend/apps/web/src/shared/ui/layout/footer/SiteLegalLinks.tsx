import Link from "next/link";
import { cn } from "@dayro/ui";

import styles from "./SiteFooter.module.css";

export interface SiteLegalLink {
  label: string;
  href: string;
}

export interface SiteLegalLinksProps {
  links: readonly SiteLegalLink[];
  className?: string;
}

/**
 * 정책 · 고객지원 링크 줄 "이용약관 · 개인정보처리방침 · FAQ".
 * 데스크톱 푸터(SiteFooter)와 모바일 사이드 메뉴 아래(2026-12-12)가 함께 쓴다. 문구는 `shared/static/site`.
 */
export function SiteLegalLinks({ links, className }: SiteLegalLinksProps) {
  return (
    <nav aria-label="정책 및 고객지원" className={cn(styles.footerNav, "text-label font-semibold text-text-muted", className)}>
      {links.map((link, index) => (
        <span key={link.href} className={styles.footerItem}>
          {index > 0 && (
            <span aria-hidden className="text-border-strong">
              ·
            </span>
          )}
          <Link
            href={link.href}
            className="rounded transition-[opacity,color] hover:text-text-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 active:opacity-60"
          >
            {link.label}
          </Link>
        </span>
      ))}
    </nav>
  );
}
