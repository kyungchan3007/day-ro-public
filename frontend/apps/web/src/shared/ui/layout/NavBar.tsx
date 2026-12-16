import Link from "next/link";
import type { ReactNode } from "react";
import { BackButton, cn, LogoHorizontal } from "@dayro/ui";
import { ROUTES } from "@/shared/config/routes";
import { OfflineStrip } from "../offline/OfflineStrip";

export interface NavBarProps {
  /** 뒤로가기 버튼 표시. 기본 true. */
  showBack?: boolean;
  /** 뒤로가기 콜백(client). backHref 가 있으면 무시된다. */
  onBack?: () => void;
  /** 뒤로가기를 Link 로 렌더할 경로. 라우트 화면에서 SSR-friendly 하게 사용. */
  backHref?: string;
  /** 가운데 영역. 기본은 홈으로 가는 데이로 로고. */
  center?: ReactNode;
  /** 우측 액션 슬롯. */
  right?: ReactNode;
  /**
   * 로고 자리. 기본 "center"(뒤로가기 + 가운데 로고).
   * "start": 로고 왼쪽 · 오른쪽 슬롯, 52px · 아래 줄 없음 — 2026-12 개편 홈 헤더(D-35). 뒤로가기 · center 는 쓰지 않는다.
   */
  logoAlign?: "center" | "start";
  className?: string;
}

/**
 * nav-bar-top : 상단 내비게이션 바 (뒤로가기 + 중앙 로고).
 * 중앙/우측은 slot 으로 열어 조합 가능하게 한다(헤드리스 지향).
 * 기본 중앙 로고는 홈(`/`)으로 이동한다(QA #14, issue #173).
 * 바로 아래에 네트워크 끊김 띠(끊긴 동안만, 시안 30 · issue #544)를 둔다.
 */
export function NavBar({
  showBack = true,
  onBack,
  backHref,
  center,
  right,
  logoAlign = "center",
  className,
}: NavBarProps) {
  if (logoAlign === "start") {
    return (
      <header className={className}>
        <nav aria-label="상단 탐색" className="flex h-[52px] w-full items-center justify-between pl-5 pr-3">
          <HomeLogoLink />
          <div className="flex items-center justify-end">{right}</div>
        </nav>
        <OfflineStrip />
      </header>
    );
  }
  return (
    <header className={cn("border-b border-border", className)}>
      <nav
        aria-label="상단 탐색"
        className="flex h-12 w-full items-center justify-between px-2"
      >
        <div className="flex w-12 items-center justify-start">
          {showBack && <BackButton href={backHref} onClick={onBack} />}
        </div>
        <div className="flex flex-1 items-center justify-center">
          {center ?? <HomeLogoLink />}
        </div>
        <div className="flex w-12 items-center justify-end">{right}</div>
      </nav>
      <OfflineStrip />
    </header>
  );
}

/** 홈으로 가는 데이로 로고(QA #14, issue #173). */
function HomeLogoLink() {
  return (
    <Link
      href={ROUTES.home}
      aria-label="데이로 홈으로"
      className="flex items-center rounded-md px-1 py-0.5 transition-opacity focus-ring active:opacity-60"
    >
      <LogoHorizontal height={22} alt="" />
    </Link>
  );
}
