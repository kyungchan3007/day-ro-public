import type { ReactNode } from "react";
import { Illustration, type IllustrationName } from "@/shared/ui/illustration";
import { cn } from "@dayro/ui";

export interface EmptyStateProps {
  /** 위쪽 일러스트. 기본 date-planning. */
  illustration?: IllustrationName;
  title: ReactNode;
  description?: ReactNode;
  /** 제목 태그. 화면 대표 제목이면 h1, 목록 안 빈 상태면 p(기본). */
  titleAs?: "p" | "h1" | "h2";
  /** 아래 행동 버튼 슬롯. `Button` 또는 `buttonClassName` 링크를 넣는다. */
  action?: ReactNode;
  /**
   * 크기. 기본 "md"(그림 140 · 제목 15px).
   * "lg": 찜한 코스 빈 상태(시안 16 `.em`) — 위 70 옆 28 · 그림 150 · 아래 14 제목 18px 700 · 6 설명 14px · 22 버튼 최대 280.
   */
  size?: "md" | "lg";
  className?: string;
}

/**
 * empty-state : 일러스트 + 제목 + 설명 + 행동 버튼 (issue #227).
 * 찜 목록 빈 상태 · 공유 링크 이동 화면이 같은 마크업을 따로 쓰던 것을 공용으로 묶었다.
 */
export function EmptyState({
  illustration = "date-planning",
  title,
  description,
  titleAs: Title = "p",
  action,
  size = "md",
  className,
}: EmptyStateProps) {
  if (size === "lg") {
    return (
      <div className={cn("flex flex-col items-center px-7 pt-[70px] text-center", className)}>
        <Illustration name={illustration} width={150} />
        <Title className="mt-3.5 text-title font-bold text-text-strong">{title}</Title>
        {description ? (
          <p className="mt-1.5 text-control leading-normal text-text-muted">{description}</p>
        ) : null}
        {action ? <div className="mt-[22px] flex w-full justify-center">{action}</div> : null}
      </div>
    );
  }
  return (
    <div className={cn("flex flex-col items-center gap-4 px-6 py-16 text-center", className)}>
      <Illustration name={illustration} width={140} />
      <div className="flex flex-col gap-1.5">
        <Title className="text-body font-semibold text-text-strong">{title}</Title>
        {description ? (
          <p className="text-label leading-relaxed text-text-muted">{description}</p>
        ) : null}
      </div>
      {action}
    </div>
  );
}
