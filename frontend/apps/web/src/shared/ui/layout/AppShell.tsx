import type { ReactNode } from "react";
import { cn } from "@dayro/ui";

export interface AppShellProps {
  /** 상단 내비게이션 슬롯 (예: <NavBar />). 컬럼 최상단에 배치된다. */
  nav?: ReactNode;
  /** 하단 고정 액션/탭 슬롯 (예: CTA 버튼, 바텀 탭). 컬럼 최하단에 배치된다. */
  footer?: ReactNode;
  /** 본문. 스캐폴딩 단계에서는 비어 있을 수 있다. */
  children?: ReactNode;
  /**
   * 본문 좌우/상하 기본 패딩을 제거한다(full-bleed 컨텐츠용).
   * 지도·이미지처럼 화면 끝까지 붙여야 할 때만 사용하고, 내부 정렬은 <Container> 로 잡는다.
   */
  bleed?: boolean;
  /** 본문(main) 클래스 확장. */
  className?: string;
  /**
   * 데스크톱(672 이상) 컬럼 테두리 · 둥근 모서리를 그린다. 기본 true.
   * 컬럼 바탕이 프레임 색과 같은 화면(로고 + 카드 골격)은 false — 빈 상자 테두리만 보이지 않게.
   */
  framed?: boolean;
}

/**
 * app-shell : 모든 화면의 표준 반응형 골격.
 *
 * 시안(*Mobile-first) 규칙을 코드로 강제한다.
 *   - 콘텐츠는 항상 중앙 단일 컬럼(max 640px).
 *   - 모바일(≤640): 컬럼이 화면을 꽉 채움(Full).
 *   - 640 초과: 컬럼은 640에서 멈추고, 좌우 여백은 프레임 색(bg-frame, 미색)으로 채워진다.
 *   - 672 이상(좌우 여백 16px 이상, 데스크톱): 위아래도 16px 띄우고 컬럼 모서리를 둥글게(radius-xl) + 얇은 테두리(푸터 색이 프레임 색과 비슷해 아래 모서리가 안 보이므로) — 2026-12-12.
 *     672 = 컬럼 640 + 양옆 16. @media 조건에는 변수를 못 써서 숫자를 그대로 쓴다.
 *     단, 로고 + 카드 골격 화면(CardScreenShell)은 컬럼 바탕이 프레임 색이라 테두리를 그리지 않는다(framed=false).
 *   - 복잡한 반응형 그리드 없이 컬럼 폭만 고정 → 요소는 비율대로만 커진다.
 *   - 컬럼 높이는 뷰포트에 고정(h-dvh): nav/footer 는 고정되고 본문(main)만 스크롤된다.
 *     → 하단 CTA(footer)가 콘텐츠 길이와 무관하게 항상 화면에 보인다.
 *
 * 앞으로 만드는 모든 페이지는 이 컴포넌트로 감싼다.
 */
export function AppShell({
  nav,
  footer,
  children,
  bleed = false,
  className,
  framed = true,
}: AppShellProps) {
  return (
    <div className={cn("flex min-h-dvh w-full justify-center bg-frame", framed && "min-[672px]:py-4")}>
      <div
        className={cn(
          "flex h-dvh w-full max-w-app flex-col bg-surface",
          framed &&
            "min-[672px]:h-[calc(100dvh-2rem)] min-[672px]:overflow-hidden min-[672px]:rounded-xl min-[672px]:ring-1 min-[672px]:ring-border",
        )}
      >
        {nav}
        <main
          className={cn(
            "min-h-0 flex-1 overflow-y-auto",
            bleed ? undefined : "px-4 py-4 sm:px-6",
            className,
          )}
        >
          {children}
        </main>
        {footer}
      </div>
    </div>
  );
}
