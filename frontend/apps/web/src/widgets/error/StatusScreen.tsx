import Link from "next/link";

import { buttonClassName, cn } from "@dayro/ui";
import { ROUTES } from "@/shared/config/routes";
import { CardScreenShell, ScreenCard, quietLinkClass } from "@/shared/ui/layout";

export interface StatusScreenProps {
  title: string;
  /** 설명 줄. 줄마다 한 줄로 고정한다(저절로 줄바뀜 없음). */
  lines: readonly string[];
  homeLabel: string;
  /** 있으면 이 버튼(예: 돌아가기)을 주 동작으로 두고 홈은 보조 링크로 내린다. */
  action?: { label: string; onClick: () => void };
}


/**
 * 오류 화면 (widgets/error) — 없는 주소 · 화면 오류 · 전체 오류가 함께 쓴다.
 * 해지 안내 화면과 같은 카드 골격. 제목 한 줄 · 설명 두 줄 고정.
 */
export function StatusScreen({ title, lines, homeLabel, action }: StatusScreenProps) {
  const primaryClass = `mt-6 ${buttonClassName({ size: "lg", fullWidth: true })}`;

  return (
    <CardScreenShell>
      <ScreenCard labelledBy="status-title">
        <div className="text-center">
          <h1 id="status-title" className="whitespace-nowrap text-title-lg font-extrabold leading-snug text-text-strong">
            {title}
          </h1>
          <p className="mt-3 text-control leading-relaxed text-text-muted">
            {lines.map((line) => (
              <span key={line} className="block whitespace-nowrap">
                {line}
              </span>
            ))}
          </p>
        </div>
        {action ? (
          <>
            <button type="button" onClick={action.onClick} className={primaryClass}>
              {action.label}
            </button>
            <Link href={ROUTES.home} className={cn("mt-2", quietLinkClass)}>
              {homeLabel}
            </Link>
          </>
        ) : (
          <Link href={ROUTES.home} className={primaryClass}>
            {homeLabel}
          </Link>
        )}
      </ScreenCard>
    </CardScreenShell>
  );
}
